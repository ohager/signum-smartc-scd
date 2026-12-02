import type { TestRecording } from "./recording";
import type { TestTrace } from "./trace";

/** A TypeScript project file after transpilation to CommonJS. */
export interface CompiledModule {
  js: string;
  sourceMap?: string;
}

/** Everything the runner needs to execute a set of test files. */
export interface RunRequest {
  /** VFS path → transpiled CommonJS. */
  modules: Record<string, CompiledModule>;
  /** VFS path → raw text, served to `?raw` imports (contract sources). */
  rawFiles: Record<string, string>;
  /** VFS path → JSON text, served parsed to `import x from "./a.json"` (scenario files, #49). */
  jsonFiles?: Record<string, string>;
  /** VFS paths of the test files to run. */
  entryPaths: string[];
  /**
   * Run only the test at this name path, e.g. `["Counter", "counts up"]`.
   *
   * A name path rather than a test id: ids are collection-order counters, so
   * inserting a test above shifts every id below it.
   */
  filter?: string[];
}

export type TestMode = "run" | "skip" | "todo" | "only";

/** `timedout` is produced by the client watchdog, never by the runner itself. */
export type TestStatus = "passed" | "failed" | "skipped" | "todo" | "timedout";

export interface TestFailure {
  message: string;
  expected?: unknown;
  actual?: unknown;
  stack?: string;
  /** 1-based source line, filled in by the client after mapping. */
  line?: number;
}

export type ConsoleLevel = "log" | "info" | "warn" | "error" | "debug";

export type TestEvent =
  | { type: "run:plan"; file: string; tests: { id: string; name: string; path: string[]; stack?: string; line?: number }[] }
  | { type: "test:start"; id: string; name: string; path: string[]; file: string }
  | {
      type: "test:end";
      id: string;
      status: TestStatus;
      durationMs: number;
      failure?: TestFailure;
      /** Values captured while this test ran, by file and line. */
      trace?: TestTrace;
      /** True when the trace hit its budget and stopped recording. */
      traceTruncated?: boolean;
    }
  | { type: "console"; testId: string | null; level: ConsoleLevel; text: string }
  | { type: "collect:error"; file: string; message: string; stack?: string }
  | { type: "hook:error"; file: string; suite: string[]; phase: "beforeAll" | "afterAll"; message: string; stack?: string }
  | { type: "run:end"; durationMs: number; recordings?: Record<string, TestRecording> };
