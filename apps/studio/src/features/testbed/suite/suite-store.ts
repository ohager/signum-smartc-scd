import { atom } from "jotai";
import type { ExecuteTestRunOptions } from "../execute-test-run";
import { initialRunState, type RunState } from "../test-run-model";
import { latestRunAtom, resetTracesAtom, tracesAtom, type LatestRun } from "../test-trace-store";

/** One project's suite run (#47): every test file, started from the Tests page. */
export interface SuiteRun {
  state: RunState;
  /** When the run started; fixed for its whole life. */
  at: number;
  running: boolean;
  /** Ended early by Stop; its partial results were not recorded as verdicts. */
  stopped: boolean;
}

/** Suite runs by project root id. In memory only: a reload clears them. */
export const suiteRunsAtom = atom<Record<string, SuiteRun>>({});

/*
 * What the Tests page shows: its own run, unless an all-files run of the same project
 * started later elsewhere (today: the assistant's `run_tests` without a file).
 */
export function pickSuiteRun(
  stored: SuiteRun | undefined,
  latest: LatestRun | null,
  sameProject: (folderId: string) => boolean,
): SuiteRun | undefined {
  if (!latest || latest.entryPaths.length > 0 || !sameProject(latest.projectFolderId)) return stored;
  if (latest.at <= (stored?.at ?? 0)) return stored;
  return { state: latest.state, at: latest.at, running: latest.state.status === "running", stopped: false };
}

/*
 * What to publish to `latestRunAtom` before opening a test file from the Tests page:
 * the editor shows a suite run only through that one slot, and another run (another
 * project's suite, the assistant) may have taken it since. Null when it still holds
 * this run, or there is no run to hand over.
 */
export function editorHandoff(
  latest: LatestRun | null,
  run: SuiteRun | undefined,
  projectId: string,
  sameProject: (folderId: string) => boolean,
): LatestRun | null {
  if (!run) return null;
  if (latest && latest.entryPaths.length === 0 && latest.at === run.at && sameProject(latest.projectFolderId)) return null;
  return { projectFolderId: projectId, entryPaths: [], state: run.state, at: run.at, source: "user" };
}

export interface SuiteRunner {
  /** Ignored while that project's suite is already running. */
  start(projectId: string): void;
  stop(projectId: string): void;
}

type StoreLike = {
  get: <V>(a: import("jotai").Atom<V>) => V;
  set: (...args: any[]) => void;
};

export interface SuiteRunnerDeps {
  store: StoreLike;
  execute: (projectId: string, options: ExecuteTestRunOptions, onState: (state: RunState) => void) => Promise<RunState>;
  recordVerdicts: (projectId: string, state: RunState) => void;
  now: () => number;
}

/*
 * Runs live here, not in the page, so a run keeps going (and keeps filling the page's
 * store) while the user looks at a failing test and comes back. Each update also goes to
 * `latestRunAtom`, which is how a test editor opened from the suite shows the result.
 */
export function createSuiteRunner({ store, execute, recordVerdicts, now }: SuiteRunnerDeps): SuiteRunner {
  const controllers = new Map<string, AbortController>();

  const put = (projectId: string, run: SuiteRun) =>
    store.set(suiteRunsAtom, (runs: Record<string, SuiteRun>) => ({ ...runs, [projectId]: run }));

  return {
    start(projectId) {
      if (controllers.has(projectId)) return;
      const controller = new AbortController();
      controllers.set(projectId, controller);
      const at = now();
      store.set(resetTracesAtom);
      // Running from the first moment: loading Monaco can take a while, and the page
      // must neither say "Not run yet" nor keep showing a previous run meanwhile.
      put(projectId, { state: initialRunState(), at, running: true, stopped: false });

      let last: RunState | null = null;
      const publish = (state: RunState) => {
        last = state;
        put(projectId, { state, at, running: true, stopped: false });
        store.set(latestRunAtom, { projectFolderId: projectId, entryPaths: [], state, at, source: "user" });
      };

      void execute(
        projectId,
        {
          signal: controller.signal,
          onEvent: (event) => {
            if (event.type === "test:end" && event.trace) {
              const { id, trace } = event;
              store.set(tracesAtom, (current: Record<string, unknown>) => ({ ...current, [id]: trace }));
            }
          },
        },
        publish,
      ).then(
        (state) => {
          controllers.delete(projectId);
          const stopped = controller.signal.aborted;
          put(projectId, { state, at, running: false, stopped });
          if (!stopped) recordVerdicts(projectId, state);
        },
        // The harness itself failed (e.g. Monaco did not load): end the run rather
        // than leave the project "running" for good. Nothing is recorded.
        () => {
          controllers.delete(projectId);
          put(projectId, { state: last ?? { ...initialRunState(), status: "done" }, at, running: false, stopped: false });
        },
      );
    },

    stop(projectId) {
      controllers.get(projectId)?.abort();
    },
  };
}
