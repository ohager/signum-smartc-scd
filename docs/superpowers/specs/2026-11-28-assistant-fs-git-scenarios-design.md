# Assistant — Folders, Git and Scenarios — Design

**Date:** 2026-11-28
**Status:** Draft, awaiting approval
**Builds on:** `2026-11-06-ai-assistant-design.md` (R1 bridge), `2026-11-27-github-sync-design.md`,
`2026-08-09-scenario-v2-ledger-design.md`

---

## 1. Intent

The assistant (R1) can read, write, edit and delete files, compile, lint, analyse gas and run
tests. The rest of an agent's normal working loop is still manual work for the user: shaping
the project tree, syncing with GitHub, and trying the contract out in the simulator. This
change lets the agent do all three, so it can carry a contract from first draft to a pushed
commit and check it in the simulator along the way. The user stays in control of anything
that leaves the browser.

## 2. Goals, non-goals, anti-goals

**Goals**

- Full file-system operations inside a project: create, delete, rename and move folders,
  and rename and move files (create, write and delete of files exist already).
- GitHub sync for the agent: status, pull and push (= commit + push).
- Scenarios as a first-class assistant feature: the agent knows the format, invalid
  scenario files are refused when written, and the agent can run a scenario in the
  simulator and read back the result.

**Non-goals**

- Branches, pull requests, linking/unlinking/importing repos, initialising a repo folder.
  These stay in the Studio UI.
- Creating, renaming or deleting whole projects with the new tools (`create_project`
  exists and stays as it is).
- Interactive debugging (breakpoints, single steps) through the assistant.

**Anti-goals** (would be a failure even if it technically works)

- The agent can push without the user seeing and confirming exactly what goes out.
- The agent ever sees or handles the GitHub token.
- A file-system operation the user cannot undo with the round's Restore.
- A pull that quietly resolves conflicts on the user's behalf.

## 3. Decisions taken in the conversation

| Topic | Decision |
|---|---|
| File-system tool shape | **mv style (A):** `create_folder`, `delete_folder`, `move_path {from, to}`. `move_path` covers rename and move for files and folders. |
| Git tools | `git_status`, `git_pull`, `git_push {message}`. Studio sync works through the GitHub API, so there is no local commit: `git_push` commits and pushes in one step. |
| Confirmation | Every `git_push` needs the user's confirmation in the Studio. `git_pull` runs without confirmation when it is conflict-free (it is undoable via checkpoint). |
| Pull conflicts | The agent never resolves them. `git_pull` returns the conflicts and the user resolves them in the existing conflict dialog. |
| Token | Stays the user's. The agent only gets an error with a hint to add a token in the Studio. |
| Scenarios | Full scope: format knowledge + validation on write + a `run_scenario` tool. |

**This reverses one earlier decision.** `docs/git-sync.md` states "The AI assistant cannot
pull, push or see the token". After this change it can pull and push (with confirmation),
and still never sees the token. The doc gets updated.

## 4. Approaches considered

**File-system tools**

- **A — mv style (picked).** Three tools; `move_path` covers rename and move for files and
  folders. Small catalog, matches how agents already think (`mv`).
- B — one tool per operation and type (`rename_file`, `move_file`, `rename_folder`,
  `move_folder`, …). Unambiguous, but seven tools that overlap heavily.
- C — one `fs` tool with an `op` enum. Compact, but the schema is murky and errors are
  harder to explain to the model.

**Git**

- **Tools run in the Studio and call the existing `GitSync` service (picked, the only
  sensible way).** The token lives in the browser's storage.
- Rejected: the relay talks to GitHub itself. The user would maintain the token twice, and
  sync logic (marker, tracked files, three-way plan) would exist in two places.

**Scenario run**

- **Headless run with the existing `ScSimulatorEngine` (picked).** The same engine as the
  debugger, so results match what the user sees.
- Rejected: driving the debugger UI. Slow, flaky, and it would take the user's screen.

## 5. Tool catalog changes

The catalog in `packages/assistant-protocol/src/catalog.ts` grows from 13 to 20 tools.
`PROTOCOL_VERSION` goes to **2**, and the catalog hash snapshot is updated deliberately.

| Tool | Kind | Timeout | Arguments | Result |
|---|---|---|---|---|
| `create_folder` | write | 10 s | `{ path }` | `{ path, created: true }` |
| `delete_folder` | write | 10 s | `{ path }` | `{ path, deleted: true, files: string[] }` (the removed file paths) |
| `move_path` | write | 10 s | `{ from, to }` | `{ from, to, kind: "file" \| "folder", moved: string[] }` (new paths of all moved files) |
| `git_status` | read | 30 s | `{ project }` | `{ linked, repo?, branch?, folder?, state, localChanges: {upserts, deletes}, remoteAhead }` |
| `git_pull` | write | 60 s | `{ project }` | `{ upToDate: true }` or `{ written, deleted, skipped }` or the conflict failure (see §7) |
| `git_push` | write | 300 s | `{ project, message }` | `{ commit, pushed: string[], deleted: string[] }` |
| `run_scenario` | read | 60 s | `{ path, extraBlocks? }` | see §8 |

Changes to existing tools:

- `write_file` and `edit_file` validate `*.scenario.json` content before saving (§8).
- The `write_file` description and the relay's `instructions.ts` mention the scenario
  format; the full schema lives in the `run_scenario` description.
- `paths.ts`: the hint "Folders cannot be created by the assistant" goes away. Writing into
  a missing folder still fails with `path_not_allowed`, now with the hint to call
  `create_folder` first (no implicit `mkdir -p`; the agent stays explicit).

## 6. File-system rules

All paths keep the existing strict syntax (`resolveWorkspacePath`: absolute, no `..`, no
backslash, no empty segments).

- **Inside a project only.** A folder path needs at least two segments (`/<project>/<folder>`).
  Neither tool can create, delete or move a project folder (`/<project>`). `move_path`
  cannot move between projects; `from` and `to` must share the first segment. Reason:
  checkpoints and rounds are per project, so cross-project changes cannot be undone with
  one Restore.
- **`create_folder`** creates one folder; its parent must exist. Existing folder →
  `path_not_allowed` with the hint that it already exists (no silent success, so the agent
  notices typos in parents).
- **`delete_folder`** deletes recursively. It returns the deleted files so the agent sees
  what it removed.
- **`move_path`**: `to` must not exist, and the parent of `to` must exist. A folder cannot
  move into itself or below itself. A file keeps the writable-type rule of `paths.ts` for
  its new name (no renaming a `.smart.c` to `.exe`); generated `.asm` files may be moved
  with their folder but not renamed on their own.
- **One contract per project.** A move or rename that would leave more than one
  `.smart.c` in the project is refused with the same rule the git sync already applies.
- **`FileSystem.moveFolder` does not exist yet** and has to be built (with a `folder:moved`
  event and the content-store updates that `moveFile` and `renameFolder` already do).
- **Undo.** Checkpoints today store files only (`relPath`, type, content). Restoring a
  round must also restore folders the agent created empty or deleted while empty.
  Checkpoints therefore also record the project's folder paths, and restore recreates
  missing folders and removes folders that did not exist at round start.
- Follow mode, gutter markers and the activity feed treat a move as a rename (old path →
  new path), not as delete + add.

## 7. Git rules

- **Wiring.** The git tools get the `GitSync` instance and the `TokenStore` from the
  `GitSyncProvider` through the same registry composition as the other handlers.
- **The lock.** `GitSync.push`, `preparePull` and `applyPull` call `assertUnlocked`, and the
  agent's own round locks the project. The agent-facing calls need a way past that check
  for the agent's own round (for example an `actor: "assistant"` option), and `applyPull`
  must **not** call `markTookOver` for an agent pull, or the agent's next write would fail
  with `user_took_over`. While an agent round is active, the UI's pull and push stay
  disabled, as today.
- **`git_status`** works for unlinked projects too (`linked: false`) so the agent can tell
  the user that the project is not connected to GitHub. It asks GitHub for `remoteAhead`;
  if GitHub is unreachable or there is no token, `remoteAhead` is `null` and the local part
  still comes back.
- **`git_pull`**: `preparePull`; `null` → `{ upToDate: true }`. Without conflicts,
  `applyPull` runs right away and the result lists the changed files; it is part of the
  agent's round, so Restore undoes it. With conflicts, nothing is applied and the call
  fails with the new code `git_conflicts`, listing the conflicting paths. The hint tells the
  agent to ask the user to pull in the Studio and resolve them there. The conflict dialog is
  not opened automatically.
- **`git_push`**: the Studio opens a **push confirmation dialog** with the commit message
  (editable by the user), the list of added, changed and deleted files, and the target
  repo, branch and folder. Allow → `GitSync.push`. Deny or close → `rejected_by_user`. The
  300 s timeout covers the user's reading time. If the relay times out while the dialog is
  still open, the dialog closes as denied, so nothing is pushed behind the agent's back.
  Only one push dialog can be open at a time.
- **Restore after an agent pull.** Restoring a round puts the files back, but the repo link
  would keep the pulled `baseCommit`, and the next push would then quietly revert the remote
  changes. So when an agent pull happens in a round, the round remembers the link as it was
  before the first pull of the round, and the round's Restore puts that link back too (the
  same thing `undoPull` does for a UI pull). *(Builder-check addition, my call.)*
- **The marker** (`.smartc-studio`) is not a local project file (it lives in the link and
  is skipped by tracking), so no extra rule is needed; it is not a writable type anyway.
- **Error mapping.** `GitSyncError` codes map to assistant errors with short, actionable
  hints. New codes in `errors.ts`:

  | New code | From | Hint (gist) |
  |---|---|---|
  | `git_no_token` | `no_token`, `auth` | Ask the user to add a GitHub token in the Studio (project Git menu); never ask for the token itself. |
  | `git_not_linked` | project has no link | Ask the user to link or import the project in the Studio. |
  | `git_conflicts` | pull with conflicts | Ask the user to pull in the Studio and resolve the listed conflicts. |
  | `git_rejected` | `not_fast_forward`, `path_taken`, `multiple_contracts`, `nothing_to_push`, `forbidden` | The message says why; for `not_fast_forward`, call `git_pull` first. |
  | `git_unavailable` | `network`, `rate_limited`, `not_found`, `truncated` | Retry later or ask the user to check the repo. |

  Marker problems (`no_marker`, `invalid_marker`, `format_unsupported`, `nested_markers`,
  `marker_changed`) map to `git_rejected` with the original message.

## 8. Scenarios

**Format knowledge.** The `run_scenario` description carries the v2 schema in compact form
(`version: 2`, `creator`, `accounts[{id, balance}]`, `transactions[{block, sender, amount,
txId?, message?, messageHex?}]`; numbers are strings in NQT, `_` separators allowed; block 1
is the activation block). `instructions.ts` gets one line pointing to it.

**Validation on write.** `write_file` and `edit_file` on `*.scenario.json` parse the new
content with the existing `parseScenario` (JSON5) before saving. An invalid scenario is not
saved; the call fails with the new code `invalid_content` and lists the reasons. The
validator currently builds its messages with `t()`, so the agent would get them in the UI
language. The assistant path needs stable English messages (for example the validator
returns codes plus parameters, and the UI and the assistant each format them).

**`run_scenario { path, extraBlocks? }`**

- `path` names a `.scenario.json` in a project. The contract is the project's single
  `.smart.c` (`contractOfProject`); no contract → `file_not_found` with a hint.
- Runs headless on a fresh `ScSimulatorEngine`: `load(source, scenario.creator)`,
  `applyScenario`, then forge blocks up to the last transaction's block plus `extraBlocks`
  (default 1, max 100), running the contract to the end of each block.
- The contract must compile; a compile error → the compile errors in the same shape as
  `compile`, and no run.
- **Result:**
  - `blocks`: one entry per forged block, with `block`, contract `status` (`finished`,
    `stopped`, `error`), `error?`, `balance`, `steps`, and `emittedTx`
  - `final`: the contract `memory` (variables) and `balance` at the end
  - `ledger`: `accounts` and `transactions` from `getLedger()`
  - `truncated`: set when output caps hit (variables and transactions are capped like
    `run_tests` caps console output)
- A guard against runaway loops: a step budget per block (the engine's AT step limits
  apply; on top, a hard cap that ends the run with `status: "error"` and a clear message).
- The run never touches the debugger UI or its state, and writes nothing.

## 9. Testing

- `assistant-protocol`: catalog snapshot updated, version 2 accepted, version 1 relay gets
  `protocol_mismatch`.
- `file-system`: `moveFolder` unit tests (events, content store, nested folders, refusal
  into itself).
- Workspace tools: every rule in §6 has a test, including cross-project refusal, the
  marker, one-contract refusal, and round Restore of created and deleted empty folders.
- Git tools against `fake-provider.ts`: status for linked and unlinked projects, pull
  up-to-date / clean / conflicts, push allowed / denied / timed out, every error mapping,
  and no `user_took_over` after an agent pull.
- Scenario: validation on write (valid, invalid, JSON5), `run_scenario` against a small
  contract with known outcome, compile-error path, runaway guard, output caps.
- Relay integration test: the new tools are listed and round-trip.

## 10. Docs

- `docs/assistant.md`: the new tools, the push dialog, scenarios.
- `docs/git-sync.md` § "The assistant": rewritten for the new behaviour.
- Relay `README.md` and `instructions.ts`: tool list, scenario hint.
- Prompts (`prompts.ts`): `write-tests` may mention scenarios as a second way to check
  behaviour; a new `ship` style prompt is out of scope.

## 11. Left to the builder

- Exact result field names beyond those listed, and the layout of the push dialog (it
  follows the existing commit dialog).
- How `actor: "assistant"` is threaded through `GitSync` (option, separate methods, or a
  wrapper), as long as UI behaviour stays unchanged.
- Whether `run_scenario` runs on the main thread or in the test worker, as long as the UI
  stays responsive for runs up to the caps.
- The exact output caps and the hard step cap.

## 12. Success criteria

- An agent can create a folder, move the test file into it, rename the contract, write a
  scenario, run it, fix the contract, push with a message the user confirms, and the user
  can undo every local step with Restore.
- An agent without a token, or on an unlinked project, gets one clear error and tells the
  user what to do.
- No push happens without a click in the Studio.
