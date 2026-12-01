import type { RunState } from "../test-run-model";

export type SuiteFileStatus = "passed" | "failed" | "running" | "pending";

export interface SuiteFailure {
  id: string;
  /** The test's name path, `describe › test`. */
  name: string;
  /** First line of the failure message. */
  message: string;
  /** 1-based line of the `it()`, when known. */
  line?: number;
}

export interface SuiteFile {
  /** File system path, the key the run's rows use. */
  path: string;
  /** Path relative to the project root, as shown on the page. */
  label: string;
  status: SuiteFileStatus;
  passed: number;
  failed: number;
  /** Skipped and todo tests. */
  skipped: number;
  durationMs: number;
  /** Failed and timed-out tests, in run order. */
  failures: SuiteFailure[];
  /** Collect errors, then hook errors as `<phase>: <message>`. */
  errors: string[];
}

const TERMINAL = new Set(["passed", "skipped", "todo"]);

const relative = (path: string, root: string) => {
  const prefix = root.endsWith("/") ? root : `${root}/`;
  return path.startsWith(prefix) ? path.slice(prefix.length) : path.replace(/^\//, "");
};

/*
 * One entry per test file of a project run, for the suite page (#47). Files come in
 * the order given, including those the run has not reached yet, so the page lists the
 * whole suite from the first moment.
 */
export function groupSuiteByFile(state: RunState, testFiles: string[], projectRootPath: string): SuiteFile[] {
  return testFiles.map((path) => {
    const rows = state.rows.filter((r) => r.file === path);
    const failing = rows.filter((r) => r.status === "failed" || r.status === "timedout");
    const errors = [
      ...state.collectErrors.filter((e) => e.file === path).map((e) => e.message),
      ...state.hookErrors.filter((e) => e.file === path).map((e) => `${e.phase}: ${e.message}`),
    ];

    let status: SuiteFileStatus = "pending";
    if (failing.length > 0 || errors.length > 0) status = "failed";
    else if (rows.some((r) => r.status === "running")) status = "running";
    // Only when every test finished: a stopped or stalled run leaves rows pending,
    // and a file whose tests never (all) ran must not show a green check.
    else if (state.status === "done" && rows.length > 0 && rows.every((r) => TERMINAL.has(r.status))) status = "passed";

    return {
      path,
      label: relative(path, projectRootPath),
      status,
      passed: rows.filter((r) => r.status === "passed").length,
      failed: failing.length,
      skipped: rows.filter((r) => r.status === "skipped" || r.status === "todo").length,
      durationMs: rows.reduce((sum, r) => sum + (r.durationMs ?? 0), 0),
      failures: failing.map((r) => ({
        id: r.id,
        name: r.path.join(" › "),
        message: (r.failure?.message ?? "").split("\n")[0]!,
        ...(r.line !== undefined ? { line: r.line } : {}),
      })),
      errors,
    };
  });
}
