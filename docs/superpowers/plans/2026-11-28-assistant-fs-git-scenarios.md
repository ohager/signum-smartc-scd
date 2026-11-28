# Assistant Folders, Git and Scenarios Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the assistant folder and file moves, GitHub status, pull and push (confirmed by the user), and scenario validation plus a headless `run_scenario`.

**Architecture:** Every new tool goes into the shared catalog (`packages/assistant-protocol`) and runs in the Studio tab through the existing registry, rounds and checkpoints. Git tools call the existing `GitSync` service, which gets an assistant actor option. `run_scenario` drives a fresh `ScSimulatorEngine` without touching the debugger.

**Tech Stack:** TypeScript, Bun (`bun test`), zod 4, React, jotai, `smartc-signum-simulator`, `smartc-signum-compiler`.

**Spec:** `docs/superpowers/specs/2026-11-28-assistant-fs-git-scenarios-design.md`

## Global Constraints

- `PROTOCOL_VERSION = 2`, `SUPPORTED_PROTOCOL_VERSIONS = [2]`. The catalog hash snapshot is updated in Task 1 only.
- Tool timeouts: `create_folder`, `delete_folder` and `move_path` 10 000 ms; `git_status` 30 000; `git_pull` 60 000; `git_push` 300 000; `run_scenario` 60 000.
- New error codes, exactly: `invalid_content`, `git_no_token`, `git_not_linked`, `git_conflicts`, `git_rejected`, `git_unavailable`.
- The agent never sees, asks for, or receives the GitHub token.
- Folder operations only inside a project: paths with at least two segments, no cross-project `move_path`.
- One `.smart.c` per project. A move or rename that would add a second one is refused.
- Every user-visible Studio string goes through i18n. New keys are added to **all 9 locales** (`de en es fr it pt-BR ru uk zh-CN`), then `bun run i18n:types` is run. Agent-facing messages (tool results and errors) are English and not translated.
- `run_scenario`: `extraBlocks` defaults to 1, max 100. Tests run with `bun test` from the repo root.
- Commits use conventional prefixes as in the history (`feat(assistant): …`, `feat(git-sync): …`, `docs(…): …`).

## Review Focus

1. **Folder renamed while its file is open in an editor:** the editor keeps showing the file under the new path. File ids survive `moveFolder`, and follow mode works by id. Test in Task 2: the file id after `moveFolder` is unchanged and `getFileIdByPath(newPath)` returns it.
2. **Push dialog still open when the relay gives up after 300 s:** nothing may be pushed afterwards. Test in Task 7: a `confirmPush` that resolves `true` after the abort signal fired does not call `sync.push`.
3. **Agent pull, then Restore of that round:** files and repo link are both back, so the next push does not revert GitHub. Test in Task 8.
4. **Scenario numbers with `_` separators and JSON5 comments** are valid on write and run (`"100_0000_0000"`, `// comment`). Tests in Task 5 and Task 6.
5. **`move_path` onto a name that differs only in case** (`Contract.smart.c` → `contract.smart.c`) on the same folder. Expected: allowed as a rename, not refused as "exists". Test in Task 4.

---

### Task 1: Protocol catalog, error codes and version 2

**Files:**
- Modify: `packages/assistant-protocol/src/catalog.ts`
- Modify: `packages/assistant-protocol/src/errors.ts`
- Modify: `packages/assistant-protocol/src/version.ts`
- Modify: `packages/assistant-protocol/src/__snapshots__/version.test.ts.snap` (regenerated)
- Modify: `packages/assistant-protocol/src/catalog.test.ts`
- Modify: `apps/studio/src/features/assistant/tools/registry.ts` (`composeHandlers` gets placeholder entries)
- Modify: `packages/studio-mcp/src/instructions.ts`, `packages/studio-mcp/README.md`

**Interfaces:**
- Produces, as zod schemas in `catalog.ts`:
  - `create_folder: { path }`
  - `delete_folder: { path }`
  - `move_path: { from: path, to: path }`
  - `git_status: { project }`
  - `git_pull: { project }`
  - `git_push: { project, message: z.string().min(1).max(5000) }`
  - `run_scenario: { path, extraBlocks?: int 0..100 }`
  - All are `.strict()`, and `path` and `project` are the existing definitions.
- Kinds: `create_folder`, `delete_folder`, `move_path`, `git_pull` and `git_push` are `"write"`; `git_status` and `run_scenario` are `"read"`.
- `composeHandlers(parts)` gets new optional groups `fsOps`, `git` and `scenario`. Missing handlers fall back to `notImplemented(tool)`, which throws `AssistantFailure("internal", "<tool> is not available yet.")`. Tasks 4, 6 and 7 replace the fallbacks.

- [ ] **Step 1: Write failing tests** in `catalog.test.ts`:
  - `toolDef("move_path")?.kind === "write"`
  - `toolDef("run_scenario")?.timeoutMs === 60_000`
  - `toolDef("git_push")?.timeoutMs === 300_000`
  - `CATALOG.length === 20`
  - `toolDef("git_push")!.input.safeParse({ project: "p", message: "" }).success === false`
  - The `run_scenario` description contains `"version": 2`, `creator`, `accounts`, `transactions`, `block 1`
  - `DEFAULT_HINTS.git_no_token` does not contain the word "paste" and mentions "Studio"
- [ ] **Step 2:** Run `bun test packages/assistant-protocol`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
  - Add the schemas, `def(...)` entries and error codes.
  - Hints, verbatim:
    - `invalid_content`: "The content was not saved. Fix the listed problems and write the file again."
    - `git_no_token`: "Ask the user to add a GitHub token in the Studio (project Git menu). Never ask for the token itself."
    - `git_not_linked`: "This project is not linked to GitHub. Ask the user to link or import it in the Studio."
    - `git_conflicts`: "Nothing was pulled. Ask the user to pull in the Studio and resolve the listed conflicts, then re-read the files."
    - `git_rejected`: "GitHub refused the operation; the message says why. If the branch moved, call git_pull first."
    - `git_unavailable`: "GitHub could not be reached or the repo was not found. Retry later or ask the user to check the repo."
  - Descriptions:
    - `move_path`: renames or moves a file or folder inside one project; `to` must not exist.
    - `git_push`: commits and pushes in one step, and the user must confirm in the Studio.
    - `git_pull`: never resolves conflicts.
    - `run_scenario`: holds the compact v2 schema from spec §8 and states that numbers are NQT strings with optional `_`.
  - `PROTOCOL_VERSION = 2`, `SUPPORTED_PROTOCOL_VERSIONS = [2]`.
  - Add the placeholder fallbacks in `composeHandlers`.
  - `instructions.ts`: tool list lines for the new tools, plus "Scenarios: write *.scenario.json (format in run_scenario), then run_scenario." README: list the new tools.
- [ ] **Step 4:** Run `bun test --update-snapshots packages/assistant-protocol`, then `bun test`. Expected: all PASS. The relay's `integration.test.ts` and `mcp-server.test.ts` list 20 tools; fix any hard-coded count there.
- [ ] **Step 5: Commit** with `feat(assistant): protocol v2 catalog for folders, git and scenarios`.

### Task 2: `FileSystem.moveFolder`

**Files:**
- Modify: `apps/studio/src/lib/file-system/file-system.ts` (next to `moveFile`)
- Modify: `apps/studio/src/lib/file-system/file-system-types.ts` (add `"folder:moved"` to `FileSystemEventType`)
- Test: `apps/studio/src/lib/file-system/file-system-mutations.test.ts`

**Interfaces:**
- Produces: `moveFolder(folderId: string, targetFolderId: string): Promise<void>`. Emits `{ type: "folder:moved", id, metadata, relatedId: targetFolderId }`.

- [ ] **Step 1: Write failing tests** in a new `describe("moveFolder")`:
  - Moving `/p/a` (holding `x.ts` and subfolder `b/y.ts`) into `/p/c` gives `getFileIdByPath("/p/c/a/x.ts") === xId` and `"/p/c/a/b/y.ts" === yId`.
  - `listFolderContents(p).folders` no longer holds `a`.
  - Moving `a` into `a/b` throws.
  - Moving the root folder throws.
  - A name clash in the target throws.
  - A `folder:moved` event fires once with `relatedId` = target id.
- [ ] **Step 2:** Run `bun test apps/studio/src/lib/file-system`. Expected: FAIL (`moveFolder` is not a function).
- [ ] **Step 3: Implement.**
  - Remove the folder from the old parent's `folderContents.folders` and add it to the target's.
  - Rewrite paths with `updatePathsRecursively`. Prefix replacement must only replace the leading `oldBase`; use `newBase + path.slice(oldBase.length)`, not `String.replace`.
  - Update `lastModified`, call `saveMetadata`, emit the event.
  - Refuse with `Error` for a target equal to the folder, below the folder, or the root folder being moved.
  - For a name clash, use the same check `createFolder` uses for duplicate folder names.
- [ ] **Step 4:** Run `bun test apps/studio/src/lib/file-system`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat(file-system): move a folder`.

### Task 3: Checkpoints record folders

**Files:**
- Modify: `apps/studio/src/features/assistant/rounds/checkpoints.ts`
- Modify: `apps/studio/src/features/assistant/bridge/assistant-runtime.ts` (round-start `capture`)
- Test: `apps/studio/src/features/assistant/rounds/checkpoints.test.ts`

**Interfaces:**
- Produces:
  - `Checkpoint.folders?: string[]`: project-relative folder paths, sorted. `undefined` means an old checkpoint, and restore then leaves folders alone.
  - `captureFolders(fs: WorkspaceFs, projectId: string): string[]`
  - `restoreProject(fs, projectId, target: CheckpointFile[], folders?: string[])`
- `restoreWithUndo` captures `folders` in its undo checkpoint and passes `target.folders` on.

- [ ] **Step 1: Write failing tests:**
  - A checkpoint taken with an empty folder `docs`, then the folder deleted: restore recreates `docs`.
  - A checkpoint without `x`, then an empty folder `x` created: restore removes `x`.
  - Restoring a checkpoint without `folders` leaves an extra empty folder in place.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/assistant/rounds`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `captureFolders` walks `listFolderContents` recursively below the project.
  - `restoreProject` first runs the existing file pass, then `ensureFolder` for every wanted folder. Then it deletes current folders not in `folders`, deepest first; by then they are empty, because their files were already removed.
  - The runtime's `capture` sets `folders: captureFolders(deps.fs, projectId)`.
  - Add `deleteFolder` to the `WorkspaceFs` `Pick` in `paths.ts`.
- [ ] **Step 4:** Run `bun test apps/studio/src/features/assistant`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat(assistant): checkpoints restore folders`.

### Task 4: `create_folder`, `delete_folder`, `move_path`

**Files:**
- Create: `apps/studio/src/features/assistant/tools/fs-tools.ts`
- Create: `apps/studio/src/features/assistant/tools/fs-tools.test.ts`
- Modify: `apps/studio/src/features/assistant/tools/paths.ts`
- Modify: `apps/studio/src/features/assistant/tools/registry.ts` (`PATH_TOOLS`, `createProjectOf`, `composeHandlers` `fsOps`)
- Modify: `apps/studio/src/features/assistant/bridge/assistant-runtime.ts` (compose `fsOps`)

**Interfaces:**
- Consumes: `moveFolder` (Task 2).
- Produces:
  - In `paths.ts`: `resolveFolderPath(fs, path): { projectId: string; parentId: string; name: string; folderId: string | null }`. It applies the same syntax rules as `resolveWorkspacePath` plus "at least two segments", throws `path_not_allowed` for a missing parent, and does not apply the writable-type check.
  - `createFsTools(fs: WorkspaceFs)` returns `{ create_folder, delete_folder, move_path }`, each returning `ToolOutput` from `workspace-tools.ts`. `touched` covers every affected file id.
  - `WorkspaceFs` gains `renameFile`, `moveFile`, `renameFolder` and `moveFolder`.
  - The hint for a missing folder in `resolveWorkspacePath` becomes: "Create it first with create_folder, or write into an existing folder (see list_files)."
  - `createProjectOf`: `create_folder` and `delete_folder` use `resolveFolderPath(…).projectId`. `move_path` uses the project of `from`, and throws `path_not_allowed` if the first segment of `to` differs.

- [ ] **Step 1: Write failing tests** in `fs-tools.test.ts`, using the in-memory `FileSystem` setup from `workspace-tools.test.ts`:
  - `create_folder /p/tests` → `{ created: true }`. Again → `path_not_allowed`. `/p/a/b` with `a` missing → `path_not_allowed`. `/p` → `path_not_allowed`.
  - `delete_folder /p/tests` holding `t.test.ts` → `files: ["/p/tests/t.test.ts"]`, and the folder is gone. `/p` → `path_not_allowed`.
  - `move_path` covers files and folders:
    - `/p/t.test.ts` → `/p/tests/t.test.ts` gives `kind: "file"` and the same file id.
    - Rename `/p/a.smart.c` → `/p/b.smart.c` works.
    - `/p/a.smart.c` → `/p/a.exe` → `path_not_allowed`.
    - Folder `/p/tests` → `/p/specs` gives `kind: "folder"` and `moved` lists the new file paths.
    - Folder into itself → `path_not_allowed`.
    - `to` exists → `path_not_allowed`.
    - `/p/x` → `/q/x` → `path_not_allowed`.
    - Moving a folder holding `other.smart.c` into a project that already has a contract → `path_not_allowed` with "one contract".
  - Review Focus 5: `/p/Contract.smart.c` → `/p/contract.smart.c` succeeds as a rename.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/assistant/tools/fs-tools.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `fs-tools.ts`.
  - The order inside `move_path` is fixed so nothing half-applies: validate everything first (syntax, same project, target free, parent exists, not into itself, writable name for files, contract count via `isContractFile`), then act.
  - For a file: `renameFile` if only the name changes, `moveFile` if only the folder changes, otherwise `moveFile` then `renameFile`. A folder works the same way with `renameFolder` and `moveFolder`.
  - A case-only rename in the same folder skips the "target exists" check when the target resolves to the source itself.
  - Wire `fsOps` into `composeHandlers` and the runtime, and add the three tools to `PATH_TOOLS` handling in `createProjectOf`.
- [ ] **Step 4:** Run `bun test apps/studio/src/features/assistant`. Expected: PASS. Update the assertions in `paths.test.ts` that check the old hint text.
- [ ] **Step 5: Commit** with `feat(assistant): create, delete, move and rename folders and files`.

### Task 5: Scenario validation on write

**Files:**
- Modify: `apps/studio/src/features/simulator/scenario/scenario-io.ts`
- Create: `apps/studio/src/features/assistant/tools/scenario-check.ts`
- Modify: `apps/studio/src/features/assistant/tools/workspace-tools.ts` (`write_file`, `edit_file`)
- Test: `apps/studio/src/features/simulator/scenario/scenario-io.test.ts`, `apps/studio/src/features/assistant/tools/workspace-tools.test.ts`

**Interfaces:**
- Produces:
  - `ScenarioIssue = { key: "notObject" | "version" | "creator" | "accounts" | "account" | "transactions" | "block" | "senderAmount" | "txId" | "message" | "messageHex"; i?: number }`
  - `scenarioIssues(value: unknown): ScenarioIssue[]` in `scenario-io.ts`
  - `validateScenario` keeps its signature and builds its messages via `t(\`simulator.scenario.invalid.${key}\`, { i })`.
  - `checkScenarioText(text: string): string[]` in `scenario-check.ts`: English messages; `[]` means valid; a JSON5 parse error becomes `"Not valid JSON5: <message>"`.

- [ ] **Step 1: Write failing tests:**
  - `scenarioIssues({ version: 1, creator: "x", accounts: [], transactions: [] })` deep-equals `[{ key: "version" }, { key: "creator" }]`.
  - `checkScenarioText('{version:2, creator:"555", accounts:[{id:"1", balance:"100_0000_0000"}], // c\n transactions:[]}')` → `[]`.
  - `checkScenarioText("{")[0]` starts with `"Not valid JSON5"`.
  - `write_file` of `/p/s.scenario.json` with `{"version":1}` fails with `invalid_content`, the message lists the problems, and the file is not created.
  - `edit_file` turning `"version": 2` into `"version": 3` fails with `invalid_content`, and the content is unchanged.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/simulator/scenario apps/studio/src/features/assistant/tools`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Refactor the checks in `validateScenario` into `scenarioIssues`; the UI behaviour stays the same.
  - `checkScenarioText` uses a fixed English table per key, with `#${i}` for indexed keys.
  - In `write_file` and `edit_file`, when the name ends with `.scenario.json` (case-insensitive), check the content and throw `AssistantFailure("invalid_content", \`${path}: ${issues.join("; ")}\`)` before saving.
- [ ] **Step 4:** Run `bun test apps/studio`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat(assistant): refuse invalid scenario files`.

### Task 6: `run_scenario`

**Files:**
- Create: `apps/studio/src/features/assistant/tools/scenario-tools.ts`
- Create: `apps/studio/src/features/assistant/tools/scenario-tools.test.ts`
- Modify: `registry.ts` (`composeHandlers` `scenario`; add `run_scenario` to `PATH_TOOLS`), `assistant-runtime.ts` (compose it)

**Interfaces:**
- Consumes: `parseScenario` (Task 5), `contractOfProject` (`@/features/project/contract`), `SimulatorEngine` (`engine.types.ts`).
- Produces: `createScenarioTools({ fs, createEngine: () => SimulatorEngine, compile: (source: string) => CompileError[] | null, maxStepsPerBlock?: number })` returns `{ run_scenario }`.
  - `compile` returns `null` when the source compiles. Extract it from the body of `build-tools.ts`'s `compile` as an exported `compileErrors(source)`.
  - The result type `RunScenarioResult`:
    - `ok: true`
    - `blocks: { block: number; status: DebugStatus; error?: string; balance: string; steps: number; emittedTx: EmittedTx[] }[]`
    - `final: { memory: Record<string,string>; balance: string }`
    - `ledger: LedgerState`
    - `truncated: boolean`
  - Alternatively `{ ok: false, errors: CompileError[] }`.
  - Caps: `MAX_MEMORY_VARS = 200`, `MAX_LEDGER_TXS = 200`. The default `maxStepsPerBlock` is 100 000.

- [ ] **Step 1: Write failing tests** with the real `ScSimulatorEngine` and a small contract that adds the received amount to a counter variable `total` on every transaction:
  - A scenario with txs in blocks 1 and 2 → `blocks.length === 3` (last tx block 2 + default `extraBlocks` 1).
  - `final.memory.total` equals the sum, and `ledger.transactions` holds both txs.
  - `extraBlocks: 0` → 2 blocks.
  - Path not `.scenario.json` → `path_not_allowed`.
  - Project without a contract → `file_not_found`.
  - A contract with a syntax error → `{ ok: false, errors: [ { line … } ] }`.
  - A scenario using `"5_0000_0000"` amounts works.
  - Runaway guard: a fake engine whose `continue()` always returns `status: "running"` with growing `steps`, plus `maxStepsPerBlock: 10`, ends with `status: "error"` and an `error` containing "step limit".
- [ ] **Step 2:** Run `bun test apps/studio/src/features/assistant/tools/scenario-tools.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Resolve the path (read mode), parse with `parseScenario`, then compile.
  - `engine.load(source, scenario.creator)`, then `engine.applyScenario(scenario)`.
  - For `b` from 1 to `lastTxBlock + extraBlocks`: `continue()`, record the block, then `forgeNextBlock()` unless it is the last block.
  - Mirror exactly the sequence the debugger's Continue and Next block buttons use (`debug-controller.ts`). If the test shows block 1 runs on `applyScenario`, adjust the loop, not the test.
  - Stop early on `status: "error"`.
  - The step guard compares `state.steps` before and after `continue()`.
- [ ] **Step 4:** Run `bun test apps/studio`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat(assistant): run a scenario headless`.

### Task 7: Git tools and the assistant actor in `GitSync`

**Files:**
- Modify: `apps/studio/src/features/git-sync/sync-service.ts`
- Create: `apps/studio/src/features/assistant/tools/git-tools.ts`
- Create: `apps/studio/src/features/assistant/tools/git-tools.test.ts`
- Test: `apps/studio/src/features/git-sync/sync-service.pull.test.ts`, `sync-service.push.test.ts`

**Interfaces:**
- Produces in `sync-service.ts`:
  - `type Actor = "user" | "assistant"`
  - `preparePull(projectId, opts?: { actor?: Actor })`, `applyPull(prepared, choices, opts?: { actor?: Actor })` and `push(projectId, message, opts?: { actor?: Actor })`
  - With `actor: "assistant"`, `assertUnlocked` is skipped and `applyPull` does not call `markTookOver`.
  - `isLinked(projectId): boolean`
- Produces in `git-tools.ts`:
  - `GitToolDeps = { sync: Pick<GitSync, "status" | "preparePull" | "applyPull" | "pendingChanges" | "push" | "isLinked">; links: Pick<RepoLinks, "get">; confirmPush(req: PushRequest, signal: AbortSignal): Promise<{ message: string } | null> }`
  - `PushRequest = { projectId: string; project: string; repo: string; branch: string; folder: string; message: string; upserts: string[]; deletes: string[] }`
  - `createGitTools(fs: WorkspaceFs, getDeps: () => GitToolDeps | null)` returns `{ git_status, git_pull, git_push }`. `getDeps()` returning `null` means git is not wired yet and leads to `git_unavailable`.
  - `mapGitError(e: unknown): AssistantFailure` follows the table in spec §7.
  - `git_push` creates an `AbortController` aborted after `toolDef("git_push").timeoutMs - 5_000`.

- [ ] **Step 1: Write failing tests**, using `fake-provider.ts` and the setup of the existing `sync-service.*.test.ts`:
  - `sync-service.pull.test.ts`: a locked project with `actor: "assistant"` → `applyPull` succeeds and `markTookOver` is not called. Without `actor` the call still throws `locked`.
  - `git-tools.test.ts`:
    - Unlinked → `git_status` returns `{ linked: false }`; `git_pull` and `git_push` fail with `git_not_linked`.
    - Linked and unchanged → `git_pull` returns `{ upToDate: true }`. With a clean remote change → `{ written: [...] }`. With conflicts → `git_conflicts` and the message lists the paths.
    - `git_push`: `confirmPush` returning `null` → `rejected_by_user`, no push. Returning `{ message: "edited" }` → the commit message on the fake is `"edited"`.
    - Review Focus 2: `confirmPush` resolving after the signal aborted → `rejected_by_user`, and the fake records no commit.
    - `GitSyncError("no_token")` → `git_no_token`. `not_fast_forward` → `git_rejected`. `network` → `git_unavailable`.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/git-sync apps/studio/src/features/assistant/tools/git-tools.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Thread `opts.actor` through the three `GitSync` methods.
  - `git_status` uses `status(projectId, { remote: true })` plus `pendingChanges`, with repo, branch and folder taken from the link.
  - `git_pull`: `preparePull`; `null` → up to date; conflicts → throw; else `applyPull(prepared, {}, { actor: "assistant" })`, returning `{ written, deleted, skipped: prepared.skipped }`.
  - `git_push`: `pendingChanges`. If empty, throw `git_rejected` "Nothing to push.". Then `confirmPush`, re-check `signal.aborted`, then `push(projectId, confirmed.message, { actor: "assistant" })`, returning `{ commit, pushed: upserts, deleted: deletes }`.
  - `touched` for a pull lists the written file ids.
- [ ] **Step 4:** Run `bun test apps/studio`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat(assistant): git status, pull and confirmed push`.

### Task 8: Runtime wiring and link restore

**Files:**
- Modify: `apps/studio/src/features/assistant/bridge/assistant-runtime.ts`
- Modify: `apps/studio/src/features/assistant/rounds/checkpoints.ts`
- Modify: `apps/studio/src/features/assistant/activity/restore-round.ts`
- Test: `apps/studio/src/features/assistant/bridge/assistant-runtime.test.ts`

**Interfaces:**
- Consumes: `createGitTools` (Task 7), `createFsTools` (Task 4), `createScenarioTools` (Task 6).
- Produces:
  - `Checkpoint.link?: RepoLink | null`. `undefined` means do not touch.
  - `restoreWithUndo(deps & { links?: Pick<RepoLinks, "get" | "set" | "removeProject"> }, …)` captures the current link into the undo checkpoint and, after the files, sets `target.link` back (`null` → `removeProject`).
  - `runtime.attachGit(deps: GitToolDeps & { links: Pick<RepoLinks, "get" | "set" | "removeProject"> }): () => void` returns a detach function.
  - The round-start `capture` stores `link: links?.get(projectId) ?? null` once git is attached.
  - `AssistantRuntimeDeps.tools` gains `createEngine` for `run_scenario`; the provider passes `() => new ScSimulatorEngine()`.

- [ ] **Step 1: Write failing tests** in `assistant-runtime.test.ts` with the fake socket, memory stores, a fake `GitSync` and a `RepoLinks` over memory storage:
  - Review Focus 3: link `baseCommit: "A"`; agent `git_pull` (fake: clean change, the link moves to `"B"`); `restoreRound(roundId).confirm()` → the files equal the round start and `links.get(p).baseCommit === "A"`.
  - Before `attachGit`, `git_status` → `git_unavailable`.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/assistant/bridge`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Hold the git deps in a mutable slot read by `getDeps`.
  - Pass `links` into `restoreDeps` and through `rewriteProject` to `restoreWithUndo`.
  - Compose `fsOps`, `git` and `scenario`, and remove the `notImplemented` fallbacks from `composeHandlers` now that every tool has a handler.
- [ ] **Step 4:** Run `bun test`. Expected: PASS.
- [ ] **Step 5: Commit** with `feat(assistant): wire git and scenario tools, restore repo links`.

### Task 9: Push confirmation dialog and provider wiring

**Files:**
- Create: `apps/studio/src/features/git-sync/push-confirm-dialog.tsx`
- Create: `apps/studio/src/features/git-sync/push-confirm-queue.ts`
- Create: `apps/studio/src/features/git-sync/push-confirm-queue.test.ts`
- Modify: `apps/studio/src/features/git-sync/git-sync-context.tsx` (`useEffect`: `runtime.attachGit(...)`; render the dialog)
- Modify: `apps/studio/src/features/assistant/ui/assistant-provider.tsx` (`createEngine`)
- Modify: `apps/studio/src/i18n/locales/*/project.json` (all 9 locales, under `git.pushConfirm.*`), then run `bun run i18n:types`

**Interfaces:**
- Consumes: `PushRequest` and the `confirmPush` signature (Task 7), `runtime.attachGit` (Task 8).
- Produces: `PushConfirmQueue` with:
  - `request(req: PushRequest, signal: AbortSignal): Promise<{ message: string } | null>`
  - `current(): PushRequest | null`
  - `answer(result: { message: string } | null): void`
  - `subscribe(fn: () => void): () => void`
  - Only one request at a time. A second request while one is open resolves `null`. An abort resolves the open request with `null` and closes it.

- [ ] **Step 1: Write failing tests** in `push-confirm-queue.test.ts`:
  - `answer({ message: "m" })` resolves the request.
  - A second `request` while one is open resolves `null`.
  - Aborting the signal resolves `null` and `current()` becomes `null`.
  - `answer` after an abort is ignored.
- [ ] **Step 2:** Run `bun test apps/studio/src/features/git-sync/push-confirm-queue.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the queue, then the dialog, modelled on `commit-dialog.tsx` and `approval-dialog.tsx`.
  - The dialog shows the title, the target `owner/repo · branch · folder`, an editable message (prefilled), and the upserts and deletes lists.
  - Buttons: Deny (outline) and Push. Closing counts as Deny.
  - Keys: `git.pushConfirm.title` ("The assistant wants to push"), `.target`, `.message`, `.changed`, `.deleted`, `.deny`, `.push`. Translate them into all 9 locales.
  - In `GitSyncProvider`, `useEffect` calls `runtime?.attachGit({ sync, links, confirmPush: queue.request })` and returns the detach function.
- [ ] **Step 4:** Run `bun run i18n:types`, then `bun test`. Expected: PASS, including `locales.test.ts` and `keys.test.ts`. Then start the Studio (`bun run dev` in `apps/studio`), connect a relay built from this branch, and run `git_push` against a test repo. The dialog appears, Deny gives `rejected_by_user`, and Push creates the commit.
- [ ] **Step 5: Commit** with `feat(git-sync): confirm assistant pushes`.

### Task 10: Docs and changelog

**Files:**
- Modify: `docs/assistant.md` (what the assistant can do: folders, git with confirmation, scenarios)
- Modify: `docs/git-sync.md` § "The assistant": replace the "cannot pull, push" paragraph. The new text says the assistant can check status, pull without conflicts, and push after your confirmation; it never sees the token; conflicts stay yours.
- Modify: `CHANGELOG.md` (Unreleased entry)
- Modify: `packages/studio-mcp/src/prompts.ts` (`write-tests`: one step "optionally write a scenario and run_scenario to see the ledger")

- [ ] **Step 1:** Write the doc changes.
- [ ] **Step 2:** Run `bun test`. Expected: PASS (`doc-walk.test.ts` checks docs).
- [ ] **Step 3: Commit** with `docs(assistant): folders, git and scenarios`.
