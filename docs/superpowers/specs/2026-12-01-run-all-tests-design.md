# Run all tests: project test suite page (#47)

## Intent

Running a project's tests today means opening each `*.test.ts` and pressing **Run**, one
file at a time. Contracts with many test files (one per handler is common) make that
tedious. The user wants one action that runs every test file of a project and a separate
page that shows the whole suite's result.

The suite page answers "what is broken"; the test file editor stays the place to fix it.

## Goals

- One click from the workflow rail runs every test file of the project.
- A project-level **Tests** page shows the suite result: per file, and the failing tests
  with their messages.
- From a failing test, one click opens its file at that test, with the run's results
  already shown in the editor.

## Non-goals

- No values view, Debug button or step-through on the suite page; those stay in the test
  file editor (decided: "overview", not "workbench").
- No persistence of suite results across reloads.
- No parallel execution, filtering, watch mode or re-run-failed-only.
- No change to the assistant's `run_tests` tool.

## Anti-goals

- The suite page must not become a second copy of the test editor's results panel.
- A suite run must never show results that disagree with what a test file editor shows
  for the same run.

## Current state (what exists)

- `executeTestRun(deps, projectFolderId, { entryPath? }, onState)` in
  `features/testbed/execute-test-run.ts` runs every `*.test.ts` of the project when
  `entryPath` is omitted. The assistant's `run_tests` without `file` already does this
  (`features/assistant/tools/studio-test-execute.ts`).
- `latestRunAtom` (`features/testbed/test-trace-store.ts`) holds the latest run that did
  not start in a test editor: `{ projectFolderId, entryPaths, state, at, source }`, with
  `entryPaths: []` meaning every test file. A test editor shows it instead of its own run
  when it is newer and covers the editor's file. `source` already allows `"user"`.
- `recordTestVerdicts(fs, projectId, state, entryPaths)` records per-file pass/fail counts
  in `fs.status.tests`, which the rail's **Test** cell reads.
- The rail (`features/workflow/rail.tsx`, cells in `rail-cells.ts`): the **Test** cell
  currently opens the most recently used test file and shows that one file's verdict.
- Project-level pages exist as routes: `/projects/:projectId/simulate`, `/deploy`
  (`App.tsx`, `pages/`). `useProjectFacts(routeFolderId)` resolves the project the same way
  the rail does.

## Approaches considered

1. **New Tests page `/projects/:projectId/tests`** — chosen. Calls `executeTestRun` for
   all files, keeps results per project in memory, publishes to `latestRunAtom` so test
   editors opened from it show their file's results. Same shape as Simulate and Deploy;
   reuses the run pipeline, verdict recording and the editor's results panel unchanged.
2. **An "all files" mode in the test file editor.** Rejected: its results panel, line
   markers and value decorations are built around one open file; other files' rows would
   need special cases everywhere, and it is not the separate page the issue asks for.
3. **A drawer or dialog over the current screen.** Rejected: results vanish when it
   closes, and there is no address for "the test page".

## Design

### Route and page

- New route `/projects/:projectId/tests` → `pages/tests/tests-page.tsx`, built with the
  existing `Page` / `PageHeader` / `PageContent` components like the Simulate page.
- Header: title, a **Run all** button (becomes **Stop** while running), and a summary
  line once results exist: passed / failed / skipped counts and total duration.
- Body, results grouped by test file, in project path order:
  - per file: path relative to the project, ✓/✗ counts, duration, and a status mark
    (passed / failed / running / pending);
  - under a file with failures: each failing test's name path (`describe › test`) and the
    first line of its failure message;
  - collect errors (file failed to load) and hook errors shown under their file, in the
    same tone as failures.
- Clicking a file opens it; clicking a failing test opens its file **at that test**:
  navigate to `/projects/:projectId/files/:fileId` with the test id in the navigation
  state; the test editor selects that row (`activeTestIdAtom`) and reveals its line.
- Empty states: no test files → a short note (and no Run all); before any run (and not
  auto-running) → "Not run yet".

### Running

- Opening the page **starts a run automatically when this session has no suite results
  for the project yet**, so the rail click is one click. Otherwise the page shows the last
  results; **Run all** re-runs.
- While running, the list fills live (rows go pending → running → passed/failed), and
  **Stop** aborts via the pipeline's `signal`.
- The run uses the same wiring as `studio-test-execute.ts` (Monaco via `loader.init()`,
  `transpileAll`, worker transport, `detectWrapperOffset`). Factor that wiring into one
  shared helper used by both, rather than copying it.
- On every state update: write the suite state for the project, and publish
  `latestRunAtom` with `entryPaths: []`, `source: "user"` and the run's start time fixed
  once (as the assistant path does).
- When the run ends: `recordTestVerdicts(fs, projectId, state, [])`, and store test
  traces the way `use-test-run.ts` does (`tracesAtom`), so the values tab works in an
  editor opened from the suite.
- A run started while another suite run for the same project is in progress is ignored
  (the button is Stop then).
- **Stop** (my call): the partial results stay on the page, marked "Stopped"; no verdicts
  are recorded for a stopped run, so the rail never shows a half run as the project's
  state.
- A test editor run or an assistant run may happen at the same time in their own workers;
  `latestRunAtom`'s `at` already decides which one an editor shows.

### Suite state

- A jotai atom holding suite runs per project id:
  `{ state: RunState; at: number; running: boolean }`. In memory only; a reload clears it.
- The page also shows an all-files run the assistant started (`latestRunAtom` with
  `entryPaths: []` for this project) when that is newer than the stored suite run.

### Rail Test cell

- **Click:** opens `/projects/:projectId/tests` (whenever the project has at least one test
  file; no test files → no click, as today).
- **Fact,** over all test files of the project, using `status.tests` and the existing
  staleness rule per file (the file's and the contract's modification times):
  - any file with a current verdict that has failures → "N failed" (sum), bad tone;
  - every file has a current verdict and none fail → "N green" (sum of passed), good;
  - otherwise (some file never run or stale) → unknown ("—");
  - no test files → "no tests", as today.
- **Highlighted** on the Tests page and on any `*.test.ts` file.
- `testCell` changes signature to take the list of test files and their verdicts; its
  unit tests in `rail-cells.test.ts` are updated accordingly.

### Text and docs

- New strings in all 9 locales (`testbed` or a new `tests-page` namespace): page title,
  Run all, Stop, summary, empty states, "Not run yet", collect/hook error labels.
- Docs, all 9 languages:
  - `guides/testing.md` gets a short "Run all tests" section (the page, the rail cell,
    clicking through to a failing test);
  - `quick-start.md`, "Test" section (my call on the wording): step 1 currently says
    clicking **Test** in the rail opens `tip-jar.test.ts`. It becomes: the Tests page
    opens and runs the project's tests (3 passed, rail shows **Test ✓ 3 green**); then
    click `tip-jar.test.ts` to open it. The later steps (read a test, break it, **Run**
    in the editor) stay.

## Left to the builder

- Exact visual layout, icons and spacing, following existing pages and the toolbar/readout
  components.
- Namespace and key names for the strings.
- Whether file rows are collapsible (failing files expanded by default if so).
- Where the shared run-wiring helper lives.
