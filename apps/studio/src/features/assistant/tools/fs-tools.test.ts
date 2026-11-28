import { describe, it, expect, beforeEach } from "bun:test";
import { createFsTools } from "./fs-tools";
import { AssistantFailure } from "./errors";
import { createTestFs } from "./test-fs";
import type { FileSystem } from "@/lib/file-system/file-system";

let fs: FileSystem;
let tools: ReturnType<typeof createFsTools>;
let p: string;

beforeEach(async () => {
  fs = createTestFs().fs;
  tools = createFsTools(fs);
  p = await fs.createFolder(fs.rootFolderId, "p");
});

async function failure(promise: Promise<unknown>): Promise<AssistantFailure> {
  try {
    await promise;
  } catch (e) {
    expect(e).toBeInstanceOf(AssistantFailure);
    return e as AssistantFailure;
  }
  throw new Error("did not throw");
}

const folderNames = (id: string) => fs.listFolderContents(id).folders.map((f) => f.metadata.name).sort();

describe("create_folder", () => {
  it("creates a folder in a project", async () => {
    const out = await tools.create_folder({ path: "/p/tests" });
    expect(out.result).toEqual({ path: "/p/tests", created: true });
    expect(folderNames(p)).toEqual(["tests"]);
  });

  it("refuses an existing folder, a missing parent and the project level", async () => {
    await tools.create_folder({ path: "/p/tests" });
    expect((await failure(tools.create_folder({ path: "/p/tests" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.create_folder({ path: "/p/a/b" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.create_folder({ path: "/p" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.create_folder({ path: "/new-project" }))).code).toBe("path_not_allowed");
  });

  it("refuses a name a file already has", async () => {
    await fs.addFile(p, "notes.md", "doc", "x");
    expect((await failure(tools.create_folder({ path: "/p/notes.md" }))).code).toBe("path_not_allowed");
  });
});

describe("delete_folder", () => {
  it("deletes recursively and lists the removed files", async () => {
    const t = await fs.createFolder(p, "tests");
    await fs.addFile(t, "t.test.ts", "test", "x");
    const out = await tools.delete_folder({ path: "/p/tests" });
    expect(out.result).toEqual({ path: "/p/tests", deleted: true, files: ["/p/tests/t.test.ts"] });
    expect(folderNames(p)).toEqual([]);
    expect(out.touched).toEqual([{ fileId: expect.any(String), projectId: p }]);
  });

  it("refuses the project folder and a missing folder", async () => {
    expect((await failure(tools.delete_folder({ path: "/p" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.delete_folder({ path: "/p/nope" }))).code).toBe("file_not_found");
  });
});

describe("move_path", () => {
  it("moves a file into a folder and keeps its id", async () => {
    const id = await fs.addFile(p, "t.test.ts", "test", "x");
    await fs.createFolder(p, "tests");
    const out = await tools.move_path({ from: "/p/t.test.ts", to: "/p/tests/t.test.ts" });
    expect(out.result).toEqual({ from: "/p/t.test.ts", to: "/p/tests/t.test.ts", kind: "file", moved: ["/p/tests/t.test.ts"] });
    expect(fs.getFileIdByPath("/p/tests/t.test.ts")).toBe(id);
    expect(out.touched).toEqual([{ fileId: id, projectId: p }]);
  });

  it("renames a file", async () => {
    const id = await fs.addFile(p, "a.smart.c", "smartc", "x");
    await tools.move_path({ from: "/p/a.smart.c", to: "/p/b.smart.c" });
    expect(fs.getFileIdByPath("/p/b.smart.c")).toBe(id);
  });

  it("moves and renames a file in one call", async () => {
    const id = await fs.addFile(p, "a.ts", "ts", "x");
    await fs.createFolder(p, "lib");
    await tools.move_path({ from: "/p/a.ts", to: "/p/lib/b.ts" });
    expect(fs.getFileIdByPath("/p/lib/b.ts")).toBe(id);
  });

  it("allows a rename that only changes the case", async () => {
    const id = await fs.addFile(p, "Contract.smart.c", "smartc", "x");
    await tools.move_path({ from: "/p/Contract.smart.c", to: "/p/contract.smart.c" });
    expect(fs.getFileIdByPath("/p/contract.smart.c")).toBe(id);
  });

  it("refuses to give a file a type that is not writable", async () => {
    await fs.addFile(p, "a.smart.c", "smartc", "x");
    expect((await failure(tools.move_path({ from: "/p/a.smart.c", to: "/p/a.exe" }))).code).toBe("path_not_allowed");
    expect(fs.getFileIdByPath("/p/a.smart.c")).not.toBeNull();
  });

  it("renames a folder and lists the new paths of its files", async () => {
    const t = await fs.createFolder(p, "tests");
    const id = await fs.addFile(t, "t.test.ts", "test", "x");
    const out = await tools.move_path({ from: "/p/tests", to: "/p/specs" });
    expect(out.result).toEqual({ from: "/p/tests", to: "/p/specs", kind: "folder", moved: ["/p/specs/t.test.ts"] });
    expect(fs.getFileIdByPath("/p/specs/t.test.ts")).toBe(id);
  });

  it("moves and renames a folder in one call", async () => {
    const t = await fs.createFolder(p, "tests");
    await fs.addFile(t, "t.test.ts", "test", "x");
    await fs.createFolder(p, "lib");
    await tools.move_path({ from: "/p/tests", to: "/p/lib/specs" });
    expect(fs.getFileIdByPath("/p/lib/specs/t.test.ts")).not.toBeNull();
  });

  it("refuses moving a folder into itself", async () => {
    const t = await fs.createFolder(p, "tests");
    await fs.createFolder(t, "inner");
    expect((await failure(tools.move_path({ from: "/p/tests", to: "/p/tests/inner/tests" }))).code).toBe("path_not_allowed");
  });

  it("refuses an existing target, file or folder", async () => {
    await fs.addFile(p, "a.ts", "ts", "x");
    await fs.addFile(p, "b.ts", "ts", "y");
    await fs.createFolder(p, "dir");
    await fs.createFolder(p, "other");
    expect((await failure(tools.move_path({ from: "/p/a.ts", to: "/p/b.ts" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.move_path({ from: "/p/dir", to: "/p/other" }))).code).toBe("path_not_allowed");
  });

  it("refuses a missing target parent and a missing source", async () => {
    await fs.addFile(p, "a.ts", "ts", "x");
    expect((await failure(tools.move_path({ from: "/p/a.ts", to: "/p/nope/a.ts" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.move_path({ from: "/p/zzz.ts", to: "/p/b.ts" }))).code).toBe("file_not_found");
  });

  it("refuses moving between projects and moving a project", async () => {
    await fs.createFolder(fs.rootFolderId, "q");
    await fs.addFile(p, "x.ts", "ts", "x");
    expect((await failure(tools.move_path({ from: "/p/x.ts", to: "/q/x.ts" }))).code).toBe("path_not_allowed");
    expect((await failure(tools.move_path({ from: "/p", to: "/r" }))).code).toBe("path_not_allowed");
  });

  it("refuses a move that would leave two contracts in the project", async () => {
    await fs.addFile(p, "main.smart.c", "smartc", "x");
    const lib = await fs.createFolder(p, "lib");
    await fs.addFile(lib, "other.ts", "ts", "y");
    const e = await failure(tools.move_path({ from: "/p/lib/other.ts", to: "/p/lib/other.smart.c" }));
    // Only a type change can add a contract, and move_path never changes a file's type.
    expect(e.code).toBe("path_not_allowed");
    expect(fs.getFileIdByPath("/p/lib/other.smart.c")).toBeNull();
  });
});

describe("move_path and file types", () => {
  it("refuses a rename that changes the file type", async () => {
    await fs.addFile(p, "draft.md", "doc", "x");
    const e = await failure(tools.move_path({ from: "/p/draft.md", to: "/p/flow.scenario.json" }));
    expect(e.code).toBe("path_not_allowed");
    expect(e.hint).toContain("write_file");
  });

  it("refuses to move or rename a generated file on its own", async () => {
    await fs.addFile(p, "x.asm", "asm", "x");
    expect((await failure(tools.move_path({ from: "/p/x.asm", to: "/p/x.md" }))).code).toBe("path_not_allowed");
  });
});
