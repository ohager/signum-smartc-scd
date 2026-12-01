# Run All Tests (Project Tests Page) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A project-level Tests page that runs every `*.test.ts` of a project in one go, reached from the workflow rail's Test cell (issue #47).

**Architecture:** The existing pipeline (`executeTestRun` without `entryPath`) does the running. A small store keeps one suite run per project outside any component, so a run survives navigation. It publishes to `latestRunAtom`, which test editors already show, so clicking through to a failing test lands in an editor that already holds the result. The page itself is a thin view over pure grouping functions.

**Tech Stack:** React 19, react-router, jotai, Monaco (TS worker for transpile), bun test, Astro/Starlight docs.

**Spec:** `docs/superpowers/specs/2026-12-01-run-all-tests-design.md`

## Global Constraints

- All new UI text goes through `t()`. Keys live under the `testbed` namespace, key group `suite`, in all 9 locales (`en de fr es it pt-BR ru uk zh-CN`); run `bun run i18n:types` after changing `en/testbed.json`.
- Suite results are in memory only; a reload clears them.
- No values view, Debug or step-through on the Tests page.
- No change to the assistant's `run_tests` behaviour (only its wiring moves into a shared helper).
- `bun test` in `apps/studio` must stay green; the docs build (`bun run build` in `apps/docs`) must pass.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Navigating away mid-run and back.** The run keeps going and the page shows its live progress. The run lives in the store, not in page state (Task 2 test: "keeps the run when the consumer goes away").
2. **A test file that fails to load (collect error) or a failing `beforeAll`.** The file shows as failed, with the error under it, never as "passed with 0 tests" (Task 1 test: "marks a file with a collect error as failed").
3. **Stop, then Run all again.** The second run starts clean: no stale "Stopped" mark, no rows from the first run (Task 2 test: "a new run after stop starts clean").
4. **Two projects run back to back.** Each project's page shows its own results (Task 2 test: "keeps runs per project").
5. **Test files in nested folders and stale verdicts after an edit.** The page shows paths relative to the project. The rail drops to "—" once any test file or the contract changes after its run (Task 1 test: "shows paths relative to the project"; Task 5 test: "is unknown when one file's verdict is stale").

---

### Task 1: Suite grouping (pure)

**Files:**
- Create: `apps/studio/src/features/testbed/suite/suite-model.ts`
- Test: `apps/studio/src/features/testbed/suite/suite-model.test.ts`

**Interfaces:**
- Consumes: `RunState`, `TestRow` from `features/testbed/test-run-model.ts`.
- Produces:
  ```ts
  export type SuiteFileStatus = "passed" | "failed" | "running" | "pending";
  export interface SuiteFailure { id: string; name: string /* path joined with " › " */; message: string /* first line */; line?: number }
  export interface SuiteFile {
    path: string;          // absolute FS path (key into run rows)
    label: string;         // path relative to the project root, no leading "/"
    status: SuiteFileStatus;
    passed: number; failed: number; skipped: number; // skipped includes "todo"
    durationMs: number;    // sum of row durations
    failures: SuiteFailure[]; // failed and timedout rows, in row order
    errors: string[];      // collect errors, then hook errors as "<phase>: <message>"
  }
  export function groupSuiteByFile(state: RunState, testFiles: string[], projectRootPath: string): SuiteFile[];
  ```

- [ ] **Step 1: Write the failing tests** in `suite-model.test.ts`, building `RunState` values by hand (`initialRunState()` plus rows/collectErrors/hookErrors):
  - "lists every test file in the given order, pending before a run": `groupSuiteByFile(initialRunState(), ["/p/b.test.ts", "/p/a.test.ts"], "/p")` → two entries in that order, both `status: "pending"`, all counts 0.
  - "counts per file and sums durations": rows `{file:"/p/a.test.ts", status:"passed", durationMs:5}`, `{… "failed", durationMs:7, failure:{message:"expected 1\nto be 2"}, path:["Suite","adds"], line:12}`, `{… "skipped"}`, `{… "todo"}` → `{passed:1, failed:1, skipped:2, durationMs:12, status:"failed", failures:[{name:"Suite › adds", message:"expected 1", line:12}]}`.
  - "counts a timed-out test as failed".
  - "marks a file with a collect error as failed": no rows, `collectErrors:[{file:"/p/a.test.ts", message:"Cannot find module"}]` with `state.status:"done"` → `status:"failed"`, `errors:["Cannot find module"]`.
  - "puts hook errors under their file": `hookErrors:[{file:"/p/a.test.ts", phase:"beforeAll", suite:[], message:"boom"}]` → `errors:["beforeAll: boom"]`, `status:"failed"`.
  - "is running while any of its tests runs or is pending in a running state": `state.status:"running"`, one row `status:"running"` → `"running"`; in a running state, a file with no rows yet stays `"pending"`.
  - "a done file with only passes is passed".
  - "shows paths relative to the project": `"/p/tests/x/a.test.ts"` with root `"/p"` → `label:"tests/x/a.test.ts"`.

- [ ] **Step 2: Run** `bun test src/features/testbed/suite/suite-model.test.ts` → FAIL (module not found).

- [ ] **Step 3: Implement `groupSuiteByFile`** in `suite-model.ts`. Status rule: any failed/timedout row, collect error or hook error → `"failed"`. Otherwise any `"running"` row → `"running"`. Otherwise, when `state.status === "done"` and the file has rows → `"passed"`. Otherwise `"pending"`.

- [ ] **Step 4: Run** the test file → PASS.

- [ ] **Step 5: Commit** `feat(studio): group a test run by file for the suite page (#47)`.

---

### Task 2: Suite store and shared Studio run wiring

**Files:**
- Create: `apps/studio/src/features/testbed/studio-run.ts`
- Modify: `apps/studio/src/features/assistant/tools/studio-test-execute.ts` (use `runInStudio`)
- Create: `apps/studio/src/features/testbed/suite/suite-store.ts`
- Test: `apps/studio/src/features/testbed/suite/suite-store.test.ts`

**Interfaces:**
- Consumes: `executeTestRun`, `ExecuteTestRunOptions` (`execute-test-run.ts`), `latestRunAtom`/`LatestRun`, `tracesAtom`, `resetTracesAtom` (`test-trace-store.ts`), `recordTestVerdicts` (`test-verdicts.ts`), `jotaiStore` (`@/stores/jotai-store`).
- Produces:
  ```ts
  // studio-run.ts: browser wiring, not unit-tested (like createWorkerTransport)
  export function runInStudio(projectFolderId: string, options: ExecuteTestRunOptions, onState: (s: RunState) => void): Promise<RunState>;
  // suite-store.ts
  export interface SuiteRun { state: RunState; at: number; running: boolean; stopped: boolean }
  export const suiteRunsAtom: Atom<Record<string, SuiteRun>>;          // keyed by project root id
  export function pickSuiteRun(stored: SuiteRun | undefined, latest: LatestRun | null, projectId: string, sameProject: (folderId: string) => boolean): SuiteRun | undefined;
  export interface SuiteRunner {
    start(projectId: string): void;  // ignored while that project's suite is running
    stop(projectId: string): void;
  }
  export function createSuiteRunner(deps: {
    store: { get: typeof jotaiStore.get; set: typeof jotaiStore.set };
    execute: (projectId: string, options: ExecuteTestRunOptions, onState: (s: RunState) => void) => Promise<RunState>;
    recordVerdicts: (projectId: string, state: RunState) => void;
    now: () => number;
  }): SuiteRunner;
  export const suiteRunner: SuiteRunner; // app singleton wired to runInStudio, jotaiStore, recordTestVerdicts(fs, id, state, [])
  ```

- [ ] **Step 1: Write the failing tests** in `suite-store.test.ts`, using `createStore()` from jotai and a fake `execute` that returns a controllable promise and captures `onState` and `options.signal`:
  - "start publishes live state to the suite and to latestRunAtom": after `start("p")` and the fake calling `onState(s1)`, `suiteRunsAtom["p"]` is `{state:s1, running:true, stopped:false, at:<now>}` and `latestRunAtom` is `{projectFolderId:"p", entryPaths:[], state:s1, source:"user", at:<same now>}`. `at` stays fixed across later `onState` calls.
  - "records verdicts and clears running when the run ends": resolve with `s2` (`status:"done"`) → `recordVerdicts` called once with `("p", s2)`; `running:false`.
  - "ignores start while running": second `start("p")` → `execute` called once.
  - "stop aborts, keeps partial results, marks stopped and records nothing": `stop("p")` → captured `signal.aborted === true`; after the fake resolves, `stopped:true`, `running:false`, `recordVerdicts` not called.
  - "a new run after stop starts clean": `start` after a stopped run → the entry is replaced (`stopped:false`, the new `state`).
  - "keeps runs per project": `start("a")` and `start("b")` → two entries, each with its own state.
  - "keeps the run when the consumer goes away": the runner has no component dependency. Start, then (simulating unmount) only read the atom later → still updates.
  - "stores test traces and resets them at start": `onEvent` passed in `options` with `{type:"test:end", id:"t1", trace:{…}}` → `tracesAtom.t1` set; a new `start` resets `tracesAtom` to `{}` first.
  - `pickSuiteRun`: returns `stored` when `latest` is null, for another project, or narrowed (`entryPaths.length > 0`), or older. Returns `{state: latest.state, at: latest.at, running: latest.state.status === "running", stopped:false}` when `latest` covers all files of this project and `latest.at > (stored?.at ?? 0)`.

- [ ] **Step 2: Run** `bun test src/features/testbed/suite/suite-store.test.ts` → FAIL.

- [ ] **Step 3: Create `runInStudio`** in `studio-run.ts`, moving the body of `createStudioTestExecute` there (`loader.init()`, `transpileAll`, `createWorkerTransport()`, `detectWrapperOffset`). Then make `createStudioTestExecute` call it, keeping its own `latestRunAtom` publishing with `source:"assistant"`.

- [ ] **Step 4: Implement `createSuiteRunner` and `pickSuiteRun`** in `suite-store.ts`. One `AbortController` per running project. Pass `signal` and an `onEvent` that stores traces as `use-test-run.ts` does (store only; do not touch `activeTestIdAtom`). The `suiteRunner` singleton's `recordVerdicts` is `(id, s) => recordTestVerdicts(FileSystem.getInstance(), id, s, [])`. Keep the singleton wiring in the same file but below the pure parts, so the test imports only `createSuiteRunner`/`pickSuiteRun` (if importing the file pulls in Monaco/`localStorage` under bun, move the singleton into `studio-run.ts`).

- [ ] **Step 5: Run** the store tests, then `bun test src/features/assistant` → PASS (the assistant's run_tests tests still pass).

- [ ] **Step 6: Commit** `feat(studio): suite runner with per-project results (#47)`.

---

### Task 3: Tests page and route

**Files:**
- Create: `apps/studio/src/pages/tests/tests-page.tsx`
- Create: `apps/studio/src/features/testbed/suite/auto-run.ts` + `auto-run.test.ts`
- Modify: `apps/studio/src/App.tsx` (route `/projects/:projectId/tests`)
- Modify: `apps/studio/src/i18n/locales/*/testbed.json` (9 files), `apps/studio/src/i18n/keys.generated.ts` (generated)

**Interfaces:**
- Consumes: `groupSuiteByFile` (Task 1); `suiteRunsAtom`, `pickSuiteRun`, `suiteRunner` (Task 2); `useProjectFacts(routeFolderId)` (`features/workflow/use-project-facts`); `isTestEntry`; `latestRunAtom`; `Page`, `PageHeader`, `PageContent` (`components/ui/page`); `findProjectOfFolder`.
- Produces: `export function shouldAutoRun(run: SuiteRun | undefined, testFileCount: number): boolean` (true only when `run` is undefined and `testFileCount > 0`). Navigation into the editor: `navigate(\`/projects/${projectId}/files/${fileId}\`, { state: { focusTest: testId } })`, which Task 4 consumes.

- [ ] **Step 1: Write failing tests** in `auto-run.test.ts`: `shouldAutoRun(undefined, 3) === true`, `shouldAutoRun(undefined, 0) === false`, `shouldAutoRun(anyRun, 3) === false` (also for a stopped run).

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** `shouldAutoRun`. **Step 4: Run** → PASS.

- [ ] **Step 5: Add strings** to `en/testbed.json` under `"suite"`, translated into the 8 other locales (use each locale's existing terms from its `testbed.json`/`workflow.json`):
  ```json
  "suite": {
    "title": "Tests",
    "runAll": "Run all",
    "stop": "Stop",
    "summary": "{passed} passed · {failed} failed · {skipped} skipped · {duration}",
    "running": "Running…",
    "stopped": "Stopped",
    "notRun": "Not run yet.",
    "noTests": "This project has no test files yet.",
    "openFile": "Open {file}"
  }
  ```
  Then `bun run i18n:types`.

- [ ] **Step 6: Build `TestsPage`** in `pages/tests/tests-page.tsx`:
  - Resolve the project with `useProjectFacts`. Test files are `files.filter(f => isTestEntry(f.path))`, sorted by path.
  - Current run: `pickSuiteRun(useAtomValue(suiteRunsAtom)[projectId], useAtomValue(latestRunAtom), projectId, id => findProjectOfFolder(fs, id) === projectId)`.
  - On mount: if `shouldAutoRun(...)`, call `suiteRunner.start(projectId)`.
  - Header: title, **Run all** / **Stop** (by `run.running`), summary from `run.state.counts` and `durationMs` once done, **Stopped** when `run.stopped`.
  - Body: one block per `SuiteFile` (from `groupSuiteByFile(run?.state ?? initialRunState(), paths, projectRootPath)`): status glyph (✓ / ✗ / spinner / ·, matching `ToolbarDiagnostic` colours), `label`, counts, duration. Then `failures` as rows (name + message) and `errors` as rows. The file label opens the file; a failure row opens the file with `state: { focusTest: failure.id }`.
  - Empty states: no test files → `suite.noTests` and no Run all; no run → `suite.notRun`.

- [ ] **Step 7: Add the route** in `App.tsx` beside `/simulate`.

- [ ] **Step 8: Verify in the browser:** start the dev server (`bun run dev` in `apps/studio`, port 3000). Open `/projects/<id>/tests` for the Tip Jar example: the run starts by itself, the summary shows 3 passed, and Stop during a run leaves "Stopped". Then run `bun test` → PASS.

- [ ] **Step 9: Commit** `feat(studio): project Tests page that runs every test file (#47)`.

---

### Task 4: Test editor opens at a given test

**Files:**
- Modify: `apps/studio/src/features/testbed/ui/test-file-editor.tsx`
- Create: `apps/studio/src/features/testbed/suite/focus-test.ts` + `focus-test.test.ts`

**Interfaces:**
- Consumes: navigation state `{ focusTest?: string }` (Task 3); `activeTestIdAtom`; the editor's `revealLine(line)`; `state.rows` (which shows `latestRunAtom` for suite runs).
- Produces: `export function focusTarget(rows: TestRow[], focusTest: string | undefined): { id: string; line?: number } | null`.

- [ ] **Step 1: Write failing tests**: `focusTarget(rows, "f#2")` → `{id:"f#2", line:12}` when that row exists. `focusTarget(rows, "missing")` → `null`. `focusTarget(rows, undefined)` → `null`.

- [ ] **Step 2: Run** → FAIL. **Step 3: Implement**. **Step 4: Run** → PASS.

- [ ] **Step 5: Wire it** in `TestFileEditor`: read `useLocation().state?.focusTest`. Once `editorReady` and the target is found in `state.rows`, call `setActiveTestId(id)` and, when `line` is set, `revealLine(line)`. Do this once per navigation (guard with a ref keyed by `location.key`), so later re-renders don't steal the cursor.

- [ ] **Step 6: Verify in the browser:** break a Tip Jar test, run all on the Tests page, click the failing test. The editor opens with the cursor on that `it(`, and the results panel shows the failure selected. Then run `bun test` → PASS.

- [ ] **Step 7: Commit** `feat(studio): open a test file at the test picked on the suite page (#47)`.

---

### Task 5: Rail Test cell opens the suite and shows the project tally

**Files:**
- Modify: `apps/studio/src/features/workflow/rail-cells.ts` (`testCell`)
- Modify: `apps/studio/src/features/workflow/rail-cells.test.ts`
- Modify: `apps/studio/src/features/workflow/rail.tsx`

**Interfaces:**
- Consumes: `TestVerdict` (`lib/file-system/project-status.ts`), `status.tests` (keyed by file id).
- Produces: `export function testCell(tests: { modified: number; verdict?: TestVerdict }[], contractModified: number): CellContent`.

- [ ] **Step 1: Rewrite the `testCell` tests** for the new signature, keeping the existing strings (`"no tests"`, `"—"`, `"N green"`, `"N failed"`):
  - "no test files" → `testCell([], 5)` → `{fact:"no tests", tone:"neutral"}`.
  - "unknown until every file has run" → one fresh green verdict plus one file without a verdict → `—`.
  - "sums passes when every file is fresh and green" → two fresh verdicts (passed 3 and 4) → `"7 green"`.
  - "reports failures from any fresh verdict even if others are unknown" → fresh `{failed:2}` plus a missing verdict → `"2 failed"`, bad.
  - "is unknown when one file's verdict is stale": `sourceModified !== modified`, or `contractModified` differs, and no fresh failures → `—`.
  - "ignores a stale failure" → stale `{failed:1}` and a fresh green → `—`.

- [ ] **Step 2: Run** `bun test src/features/workflow/rail-cells.test.ts` → FAIL.

- [ ] **Step 3: Implement the new `testCell`.** A verdict is fresh when `verdict.sourceModified === modified && verdict.contractModified === contractModified`.

- [ ] **Step 4: Update `rail.tsx`:**
  - pass all test files: `tests.map(f => ({ modified: f.lastModified, verdict: status.tests[f.id] }))`;
  - `go`: `tests.length ? () => navigate(\`/projects/${projectId}/tests\`) : undefined`;
  - `here("test")`: `pathname.endsWith("/tests")` or the open file is a `*.test.ts`;
  - remove the `activeTest`/recents lookup.

- [ ] **Step 5: Run** `bun test` → PASS. **Verify in the browser:** the rail Test cell opens the Tests page, shows "3 green" after a run, and "—" after editing a test file.

- [ ] **Step 6: Commit** `feat(studio): rail Test cell opens the suite and tallies the project (#47)`.

---

### Task 6: Docs

**Files:**
- Modify: `apps/docs/src/content/docs/guides/testing.md` and the 8 translations `apps/docs/src/content/docs/{de,es,fr,it,pt-br,ru,uk,zh-cn}/guides/testing.md`
- Modify: `apps/docs/src/content/docs/quick-start.md` and its 8 translations

- [ ] **Step 1: testing.md (9 languages):** add a section "Run all tests" (anchor `{#run-all}` in translations, as the other headings do). It covers: click **Test** in the workflow rail (or open the Tests page), which runs every test file of the project and lists each file with its passes and failures. Click a failing test to open its file at that test. **Stop** ends a run early. The rail shows the project's tally. Use each locale's UI labels from Task 3's strings.

- [ ] **Step 2: quick-start.md (9 languages), "Test" section:** step 1 becomes "Click **Test** in the workflow rail. The Tests page opens and runs the project's tests: `tip-jar.test.ts`, 3 passed. The rail now shows **Test ✓ 3 green**." Step 2 becomes "Click `tip-jar.test.ts` to open it." The rest stays (the three test names move under step 1). Keep each locale's existing typography (French uses U+202F before `:` and `;`).

- [ ] **Step 3: Run** `bun run build` in `apps/docs` → "Complete!" with no new warnings.

- [ ] **Step 4: Commit** `docs: run all tests from the rail's Test cell (#47)`.
