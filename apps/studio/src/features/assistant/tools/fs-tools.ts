import type { ToolArgs } from "@smartc-studio/assistant-protocol";
import { AssistantFailure } from "./errors";
import { isWritableName, pathSegments, resolveFolderPath, resolveProject, type WorkspaceFs } from "./paths";
import { fileTypeFor, type ToolOutput, type Touched } from "./workspace-tools";

function refused(message: string, hint?: string): never {
  throw new AssistantFailure("path_not_allowed", message, hint);
}

interface Entry {
  projectId: string;
  /** null when a folder on the way is missing. */
  parentId: string | null;
  name: string;
  fileId: string | null;
  folderId: string | null;
}

/* Looks a path up without refusing anything beyond syntax, so callers decide what a miss means. */
function lookup(fs: WorkspaceFs, path: string): Entry {
  const segments = pathSegments(path);
  if (segments.length < 2) refused(`Path "${path}" names a project, not a file or folder inside one.`);
  const projectId = resolveProject(fs, segments[0]!);
  const name = segments[segments.length - 1]!;
  let parentId: string = projectId;
  for (const segment of segments.slice(1, -1)) {
    const next = fs.listFolderContents(parentId).folders.find((f) => f.metadata.name === segment);
    if (!next) return { projectId, parentId: null, name, fileId: null, folderId: null };
    parentId = next.id;
  }
  const contents = fs.listFolderContents(parentId);
  return {
    projectId,
    parentId,
    name,
    fileId: contents.files.find((f) => f.metadata.name === name)?.id ?? null,
    folderId: contents.folders.find((f) => f.metadata.name === name)?.id ?? null,
  };
}

/* The project a move works in; `from` and `to` must share it, since rounds and checkpoints are per project. */
export function projectOfMove(fs: WorkspaceFs, from: string, to: string): string {
  const a = pathSegments(from);
  const b = pathSegments(to);
  if (a.length < 2 || b.length < 2) refused("move_path works on files and folders inside a project, not on projects.");
  if (a[0] !== b[0]) refused(`"${from}" and "${to}" are in different projects.`, "Moves stay inside one project.");
  return resolveProject(fs, a[0]!);
}

function nameTaken(fs: WorkspaceFs, folderId: string, name: string): boolean {
  const c = fs.listFolderContents(folderId);
  return c.files.some((f) => f.metadata.name === name) || c.folders.some((f) => f.metadata.name === name);
}

export function createFsTools(fs: WorkspaceFs) {
  return {
    async create_folder(args: ToolArgs<"create_folder">): Promise<ToolOutput<{ path: string; created: true }>> {
      const { parentId, name } = resolveFolderPath(fs, args.path);
      if (nameTaken(fs, parentId, name)) refused(`${args.path} already exists.`, "Check the tree with list_files.");
      await fs.createFolder(parentId, name);
      return { result: { path: args.path, created: true } };
    },

    async delete_folder(args: ToolArgs<"delete_folder">): Promise<ToolOutput<{ path: string; deleted: true; files: string[] }>> {
      const { projectId, folderId } = resolveFolderPath(fs, args.path);
      if (!folderId) throw new AssistantFailure("file_not_found", `No folder at ${args.path}.`, "Check the tree with list_files.");
      const files = fs.listFilesRecursive(folderId);
      await fs.deleteFolder(folderId);
      return {
        result: { path: args.path, deleted: true, files: files.map((f) => f.path).sort() },
        touched: files.map((f) => ({ fileId: f.id, projectId })),
      };
    },

    async move_path(
      args: ToolArgs<"move_path">,
    ): Promise<ToolOutput<{ from: string; to: string; kind: "file" | "folder"; moved: string[] }>> {
      const projectId = projectOfMove(fs, args.from, args.to);
      const src = lookup(fs, args.from);
      const dst = lookup(fs, args.to);

      // Everything is checked before anything changes, so a refused move leaves no half-applied state.
      if (!src.fileId && !src.folderId) throw new AssistantFailure("file_not_found", `Nothing at ${args.from}.`);
      if (!dst.parentId) refused(`The parent folder of ${args.to} does not exist.`, "Create it first with create_folder.");
      if (dst.fileId || dst.folderId) refused(`${args.to} already exists.`, "Pick a free name or delete the target first.");
      const kind = src.folderId ? "folder" : "file";
      const sameParent = src.parentId === dst.parentId;
      const sameName = src.name === dst.name;

      if (kind === "folder" && (args.to + "/").startsWith(args.from + "/")) {
        refused(`${args.from} cannot be moved into itself.`);
      }
      if (kind === "file") {
        if (!isWritableName(src.name)) {
          refused(`"${src.name}" is generated and cannot be moved or renamed on its own.`, "Move the folder that holds it instead.");
        }
        // The type picks the editor and the checks (a scenario is validated), so a rename must keep it.
        if (fileTypeFor(src.name) !== fileTypeFor(dst.name)) {
          refused(
            `Renaming "${src.name}" to "${dst.name}" would change the file type.`,
            "Create the new file with write_file and remove the old one with delete_file.",
          );
        }
        if (!isWritableName(dst.name)) {
          refused(
            `"${dst.name}" is not a writable file type.`,
            "Writable files end in .smart.c, .test.ts, .ts, .scenario.json, .labels.json, .inspect.json or .md.",
          );
        }
      }

      /*
       * Moving and renaming at once takes two steps. Pick the order whose intermediate
       * name is free: move first unless the target folder already holds the old name.
       */
      const renameFirst = !sameParent && !sameName && nameTaken(fs, dst.parentId, src.name);
      if (renameFirst && nameTaken(fs, src.parentId!, dst.name)) {
        refused(`${args.from} cannot be moved and renamed in one step here.`, "Rename it first, then move it.");
      }

      if (kind === "file") {
        const id = src.fileId!;
        if (renameFirst) await fs.renameFile(id, dst.name);
        if (!sameParent) await fs.moveFile(id, dst.parentId);
        if (!sameName && !renameFirst) await fs.renameFile(id, dst.name);
        return {
          result: { from: args.from, to: args.to, kind, moved: [args.to] },
          touched: [{ fileId: id, projectId }],
        };
      }

      const id = src.folderId!;
      if (renameFirst) await fs.renameFolder(id, dst.name);
      if (!sameParent) await fs.moveFolder(id, dst.parentId);
      if (!sameName && !renameFirst) await fs.renameFolder(id, dst.name);
      const files = fs.listFilesRecursive(id);
      const touched: Touched[] = files.map((f) => ({ fileId: f.id, projectId }));
      return { result: { from: args.from, to: args.to, kind, moved: files.map((f) => f.path).sort() }, touched };
    },
  };
}

export type FsTools = ReturnType<typeof createFsTools>;
