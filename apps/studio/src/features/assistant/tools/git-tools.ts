import { toolDef, type ToolArgs } from "@smartc-studio/assistant-protocol";
import type { GitSync } from "@/features/git-sync/sync-service";
import { GitSyncError, type GitSyncErrorCode } from "@/lib/git-sync/errors";
import type { RepoLinks } from "@/lib/git-sync/repo-links";
import { AssistantFailure } from "./errors";
import { resolveProject, type WorkspaceFs } from "./paths";
import type { ToolOutput, Touched } from "./workspace-tools";

/** What the Studio shows the user before an assistant push. */
export interface PushRequest {
  projectId: string;
  project: string;
  repo: string;
  branch: string;
  folder: string;
  message: string;
  upserts: string[];
  deletes: string[];
}

export interface GitToolDeps {
  sync: Pick<GitSync, "status" | "preparePull" | "applyPull" | "pendingChanges" | "push" | "isLinked">;
  links: Pick<RepoLinks, "get">;
  /** Resolves the message the user confirmed (possibly edited), or null when they denied or the signal aborted. */
  confirmPush(req: PushRequest, signal: AbortSignal): Promise<{ message: string } | null>;
  /** Called when GitHub rejected the token (401) or denied it access (403), so the Studio can offer to change it. */
  onTokenProblem?(e: GitSyncError): void;
}

const ASSISTANT = { actor: "assistant" } as const;

/* Leaves the relay's own timeout a margin, so the dialog closes before the agent is told the call failed. */
const PUSH_DEADLINE_MS = toolDef("git_push")!.timeoutMs - 5_000;

const NO_TOKEN: GitSyncErrorCode[] = ["no_token", "auth"];
const TOKEN_PROBLEM: GitSyncErrorCode[] = ["auth", "forbidden"];
const UNAVAILABLE: GitSyncErrorCode[] = ["network", "rate_limited", "not_found", "truncated"];

/** Maps a sync failure to the assistant error the agent can act on (spec §7). */
export function mapGitError(e: unknown): AssistantFailure {
  if (e instanceof AssistantFailure) return e;
  if (e instanceof GitSyncError) {
    if (NO_TOKEN.includes(e.code)) return new AssistantFailure("git_no_token", e.message);
    if (e.code === "forbidden") return new AssistantFailure("git_forbidden", e.message);
    if (UNAVAILABLE.includes(e.code)) return new AssistantFailure("git_unavailable", e.message);
    if (e.code === "unresolved_conflicts") return new AssistantFailure("git_conflicts", e.message);
    return new AssistantFailure("git_rejected", e.message);
  }
  return new AssistantFailure("internal", e instanceof Error ? e.message : String(e));
}

export interface GitToolOptions {
  pushDeadlineMs?: number;
  /** Runs right before a pull changes the project, so the round can remember the link to restore. */
  beforePull?: (projectId: string) => Promise<void>;
}

export function createGitTools(fs: WorkspaceFs, getDeps: () => GitToolDeps | null, opts: GitToolOptions = {}) {
  const deadlineMs = opts.pushDeadlineMs ?? PUSH_DEADLINE_MS;

  function wired(): GitToolDeps {
    const deps = getDeps();
    if (!deps) throw new AssistantFailure("git_unavailable", "GitHub sync is not available in this Studio tab yet.");
    return deps;
  }

  function linkedProject(deps: GitToolDeps, project: string) {
    const projectId = resolveProject(fs, project);
    const link = deps.links.get(projectId);
    if (!deps.sync.isLinked(projectId) || !link) {
      throw new AssistantFailure("git_not_linked", `Project "${project}" is not linked to a GitHub repository.`);
    }
    return { projectId, link };
  }

  async function guarded<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (e) {
      if (e instanceof GitSyncError && TOKEN_PROBLEM.includes(e.code)) getDeps()?.onTokenProblem?.(e);
      throw mapGitError(e);
    }
  }

  return {
    git_status: (args: ToolArgs<"git_status">) =>
      guarded(async (): Promise<ToolOutput<Record<string, unknown>>> => {
        const deps = wired();
        const projectId = resolveProject(fs, args.project);
        const link = deps.links.get(projectId);
        if (!link) return { result: { linked: false } };
        const { state, remoteAhead } = await deps.sync.status(projectId, { remote: true });
        const localChanges = await deps.sync.pendingChanges(projectId);
        return {
          result: {
            linked: true,
            repo: `${link.owner}/${link.repo}`,
            branch: link.branch,
            folder: link.path,
            state,
            localChanges,
            remoteAhead,
          },
        };
      }),

    git_pull: (args: ToolArgs<"git_pull">) =>
      guarded(async (): Promise<ToolOutput<{ upToDate: true } | { written: string[]; deleted: string[]; skipped: string[] }>> => {
        const deps = wired();
        const { projectId } = linkedProject(deps, args.project);
        const prepared = await deps.sync.preparePull(projectId, ASSISTANT);
        if (!prepared) return { result: { upToDate: true } };
        if (prepared.conflicts.length > 0) {
          const paths = prepared.conflicts.map((c) => c.relPath).sort();
          throw new AssistantFailure("git_conflicts", `Conflicts with GitHub in: ${paths.join(", ")}.`);
        }
        await opts.beforePull?.(projectId);
        const { written, deleted } = await deps.sync.applyPull(prepared, {}, ASSISTANT);
        const projectPath = fs.getFolder(projectId).path;
        const touched: Touched[] = written
          .map((rel) => fs.getFileIdByPath(`${projectPath}/${rel}`))
          .filter((id): id is string => id !== null)
          .map((fileId) => ({ fileId, projectId }));
        return { result: { written, deleted, skipped: prepared.skipped }, touched };
      }),

    git_push: (args: ToolArgs<"git_push">) =>
      guarded(async (): Promise<ToolOutput<{ commit: string; pushed: string[]; deleted: string[] }>> => {
        const deps = wired();
        const { projectId, link } = linkedProject(deps, args.project);
        const { upserts, deletes } = await deps.sync.pendingChanges(projectId);
        if (upserts.length + deletes.length === 0) throw new AssistantFailure("git_rejected", "Nothing to push.");

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), deadlineMs);
        let confirmed: { message: string } | null;
        try {
          confirmed = await deps.confirmPush(
            {
              projectId,
              project: args.project,
              repo: `${link.owner}/${link.repo}`,
              branch: link.branch,
              folder: link.path,
              message: args.message,
              upserts,
              deletes,
            },
            controller.signal,
          );
        } finally {
          clearTimeout(timer);
        }
        // A late answer must not push: the agent was already told the call failed.
        if (!confirmed || controller.signal.aborted) {
          throw new AssistantFailure("rejected_by_user", "The user did not confirm the push.");
        }
        const { commit } = await deps.sync.push(projectId, confirmed.message, ASSISTANT);
        return { result: { commit, pushed: upserts, deleted: deletes } };
      }),
  };
}

export type GitTools = ReturnType<typeof createGitTools>;
