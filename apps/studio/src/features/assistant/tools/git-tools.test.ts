import { describe, expect, it } from "bun:test";
import { MemoryCheckpointStore } from "@/features/assistant/rounds/checkpoints";
import { FakeGitHub } from "@/features/git-sync/fake-provider";
import { GitSync } from "@/features/git-sync/sync-service";
import { GitSyncError } from "@/lib/git-sync/errors";
import { serializeMarker } from "@/lib/git-sync/marker";
import type { RepoRef } from "@/lib/git-sync/provider";
import { RepoLinks } from "@/lib/git-sync/repo-links";
import { AssistantFailure } from "./errors";
import { createGitTools, mapGitError, type GitToolDeps, type PushRequest } from "./git-tools";
import { createTestFs } from "./test-fs";

const ref: RepoRef = { owner: "o", repo: "repo" };

async function setup(confirm: GitToolDeps["confirmPush"] = async (req) => ({ message: req.message })) {
  const gh = new FakeGitHub();
  const { fs, storage } = createTestFs();
  const links = new RepoLinks(storage);
  const state = { locked: true, tookOver: [] as string[] };
  const sync = new GitSync({
    fs,
    links,
    provider: () => gh,
    checkpoints: new MemoryCheckpointStore(),
    clock: { now: () => 0 },
    flush: async () => {},
    isLocked: () => state.locked,
    markTookOver: (id) => state.tookOver.push(id),
  });
  await gh.seed(ref, "main", { "c/.smartc-studio": serializeMarker({ format: 1 }), "c/a.smart.c": "int a;", "c/b.ts": "b" });
  state.locked = false;
  const { projectId } = await sync.importProject(ref, "main", "c");
  // The agent's own round holds the lock while its git tools run.
  state.locked = true;
  const project = fs.getFolder(projectId).name;
  const messages: string[] = [];
  const requests: PushRequest[] = [];
  const deps: GitToolDeps = {
    sync: {
      status: (...a) => sync.status(...a),
      preparePull: (...a) => sync.preparePull(...a),
      applyPull: (...a) => sync.applyPull(...a),
      pendingChanges: (...a) => sync.pendingChanges(...a),
      isLinked: (...a) => sync.isLinked(...a),
      push: (id, message, opts) => {
        messages.push(message);
        return sync.push(id, message, opts);
      },
    },
    links,
    confirmPush: (req, signal) => {
      requests.push(req);
      return confirm(req, signal);
    },
  };
  const tools = createGitTools(fs, () => deps);
  const fileId = (rel: string) => fs.getFileIdByPath(`/${project}/${rel}`)!;
  const edit = (rel: string, text: string) => fs.saveFile(fileId(rel), text);
  return { gh, fs, sync, links, state, tools, deps, project, projectId, messages, requests, edit, fileId };
}

async function failure(promise: Promise<unknown>): Promise<AssistantFailure> {
  try {
    await promise;
  } catch (e) {
    expect(e).toBeInstanceOf(AssistantFailure);
    return e as AssistantFailure;
  }
  throw new Error("did not throw");
}

describe("git tools on an unlinked project", () => {
  it("status says not linked; pull and push fail with git_not_linked", async () => {
    const { fs, tools } = await setup();
    await fs.createFolder(fs.rootFolderId, "plain");
    expect((await tools.git_status({ project: "plain" })).result).toEqual({ linked: false });
    expect((await failure(tools.git_pull({ project: "plain" }))).code).toBe("git_not_linked");
    expect((await failure(tools.git_push({ project: "plain", message: "m" }))).code).toBe("git_not_linked");
  });
});

describe("git_status", () => {
  it("reports repo, branch, folder, local changes and whether GitHub moved", async () => {
    const { gh, tools, project, edit } = await setup();
    await edit("b.ts", "b2");
    await gh.seed(ref, "main", { "c/new.ts": "n" });
    const r = (await tools.git_status({ project })).result;
    expect(r).toMatchObject({
      linked: true,
      repo: "o/repo",
      branch: "main",
      folder: "c",
      localChanges: { upserts: ["b.ts"], deletes: [] },
      remoteAhead: true,
    });
  });
});

describe("git_pull", () => {
  it("is up to date when GitHub did not move", async () => {
    const { tools, project } = await setup();
    expect((await tools.git_pull({ project })).result).toEqual({ upToDate: true });
  });

  it("applies a clean pull inside the agent's lock without a takeover", async () => {
    const { gh, tools, project, state, fs, fileId } = await setup();
    await gh.seed(ref, "main", { "c/b.ts": "b-remote" });
    const out = await tools.git_pull({ project });
    expect(out.result).toEqual({ written: ["b.ts"], deleted: [], skipped: [] });
    expect((await fs.loadFile<string>(fileId("b.ts"))).content).toBe("b-remote");
    expect(state.tookOver).toEqual([]);
    expect(out.touched?.map((t) => t.fileId)).toEqual([fileId("b.ts")]);
  });

  it("fails with git_conflicts, listing the paths, and changes nothing", async () => {
    const { gh, tools, project, edit, fs, fileId } = await setup();
    await edit("b.ts", "mine");
    await gh.seed(ref, "main", { "c/b.ts": "theirs" });
    const e = await failure(tools.git_pull({ project }));
    expect(e.code).toBe("git_conflicts");
    expect(e.message).toContain("b.ts");
    expect((await fs.loadFile<string>(fileId("b.ts"))).content).toBe("mine");
  });
});

describe("git_push confirmation", () => {
  it("sends the request and pushes with the confirmed message", async () => {
    const { gh, tools, project, edit, messages, requests } = await setup(async () => ({ message: "edited" }));
    await edit("b.ts", "b2");
    const r = (await tools.git_push({ project, message: "agent message" })).result;
    expect(requests[0]).toMatchObject({ project, repo: "o/repo", branch: "main", folder: "c", message: "agent message", upserts: ["b.ts"], deletes: [] });
    expect(messages).toEqual(["edited"]);
    expect(r).toMatchObject({ pushed: ["b.ts"], deleted: [] });
    expect(gh.files(ref, "main")["c/b.ts"]).toBe("b2");
  });

  it("a denied push fails with rejected_by_user and pushes nothing", async () => {
    const { gh, tools, project, edit, messages } = await setup(async () => null);
    await edit("b.ts", "b2");
    expect((await failure(tools.git_push({ project, message: "m" }))).code).toBe("rejected_by_user");
    expect(messages).toEqual([]);
    expect(gh.files(ref, "main")["c/b.ts"]).toBe("b");
  });

  it("a confirmation that arrives after the deadline pushes nothing", async () => {
    const { gh, fs, deps, project, edit, messages } = await setup(
      (_req, signal) =>
        new Promise((resolve) => {
          signal.addEventListener("abort", () => resolve({ message: "late" }));
        }),
    );
    await edit("b.ts", "b2");
    const t = createGitTools(fs, () => deps, { pushDeadlineMs: 5 });
    expect((await failure(t.git_push({ project, message: "m" }))).code).toBe("rejected_by_user");
    expect(messages).toEqual([]);
    expect(gh.files(ref, "main")["c/b.ts"]).toBe("b");
  });

  it("nothing to push fails with git_rejected before asking the user", async () => {
    const { tools, project, requests } = await setup();
    expect((await failure(tools.git_push({ project, message: "m" }))).code).toBe("git_rejected");
    expect(requests).toEqual([]);
  });
});

describe("git tools on a token problem (#65)", () => {
  async function failingPush(error: GitSyncError) {
    const ctx = await setup();
    const seen: GitSyncError[] = [];
    const deps: GitToolDeps = {
      ...ctx.deps,
      sync: { ...ctx.deps.sync, push: async () => Promise.reject(error) },
      onTokenProblem: (e) => seen.push(e),
    };
    await ctx.edit("b.ts", "b2");
    const tools = createGitTools(ctx.fs, () => deps);
    const f = await failure(tools.git_push({ project: ctx.project, message: "m" }));
    return { f, seen };
  }

  it("a push GitHub denies (403) fails with git_forbidden, a hint on the token, and tells the Studio", async () => {
    const error = new GitSyncError("forbidden", "GitHub denied access", { status: 403 });
    const { f, seen } = await failingPush(error);
    expect(f.code).toBe("git_forbidden");
    expect(f.hint).toContain("Contents: read and write");
    expect(f.hint).not.toContain("git_pull");
    expect(seen).toEqual([error]);
  });

  it("a rejected token (401) tells the Studio too", async () => {
    const error = new GitSyncError("auth", "GitHub rejected the token", { status: 401 });
    const { f, seen } = await failingPush(error);
    expect(f.code).toBe("git_no_token");
    expect(seen).toEqual([error]);
  });

  it("other sync errors do not", async () => {
    const { f, seen } = await failingPush(new GitSyncError("not_fast_forward", "The branch moved"));
    expect(f.code).toBe("git_rejected");
    expect(seen).toEqual([]);
  });
});

describe("git tools before git is wired", () => {
  it("fail with git_unavailable", async () => {
    const { fs } = createTestFs();
    await fs.createFolder(fs.rootFolderId, "p");
    const tools = createGitTools(fs, () => null);
    expect((await failure(tools.git_status({ project: "p" }))).code).toBe("git_unavailable");
  });
});

describe("mapGitError", () => {
  it("maps sync errors to assistant codes", () => {
    expect(mapGitError(new GitSyncError("no_token", "x")).code).toBe("git_no_token");
    expect(mapGitError(new GitSyncError("auth", "x")).code).toBe("git_no_token");
    expect(mapGitError(new GitSyncError("forbidden", "x")).code).toBe("git_forbidden");
    expect(mapGitError(new GitSyncError("not_fast_forward", "moved")).code).toBe("git_rejected");
    expect(mapGitError(new GitSyncError("invalid_marker", "x")).code).toBe("git_rejected");
    expect(mapGitError(new GitSyncError("network", "x")).code).toBe("git_unavailable");
    expect(mapGitError(new GitSyncError("rate_limited", "x")).code).toBe("git_unavailable");
    expect(mapGitError(new GitSyncError("not_fast_forward", "The branch moved")).message).toContain("The branch moved");
  });

  it("passes assistant failures through and wraps anything else as internal", () => {
    const f = new AssistantFailure("git_conflicts", "x");
    expect(mapGitError(f)).toBe(f);
    expect(mapGitError(new Error("boom")).code).toBe("internal");
  });
});
