import { describe, expect, it } from "bun:test";
import { initialRunState, type RunState, type TestRow } from "../test-run-model";
import { groupSuiteByFile } from "./suite-model";

const A = "/p/a.test.ts";
const B = "/p/b.test.ts";

let n = 0;
const row = (over: Partial<TestRow>): TestRow => ({
  id: `${over.file ?? A}#${n++}`,
  name: "t",
  path: ["t"],
  file: A,
  status: "passed",
  logs: [],
  ...over,
});

const done = (over: Partial<RunState>): RunState => ({ ...initialRunState(), status: "done", ...over });

describe("groupSuiteByFile", () => {
  it("lists every test file in the given order, pending before a run", () => {
    const files = groupSuiteByFile(initialRunState(), [B, A], "/p");
    expect(files.map((f) => [f.path, f.status, f.passed, f.failed, f.skipped])).toEqual([
      [B, "pending", 0, 0, 0],
      [A, "pending", 0, 0, 0],
    ]);
  });

  it("counts per file and sums durations", () => {
    const failing = row({
      status: "failed",
      durationMs: 7,
      path: ["Suite", "adds"],
      line: 12,
      failure: { message: "expected 1\nto be 2" },
    });
    const state = done({
      rows: [row({ durationMs: 5 }), failing, row({ status: "skipped" }), row({ status: "todo" })],
    });
    const [a] = groupSuiteByFile(state, [A], "/p");
    expect(a).toMatchObject({ passed: 1, failed: 1, skipped: 2, durationMs: 12, status: "failed" });
    expect(a!.failures).toEqual([{ id: failing.id, name: "Suite › adds", message: "expected 1", line: 12 }]);
  });

  it("counts a timed-out test as failed", () => {
    const [a] = groupSuiteByFile(done({ rows: [row({ status: "timedout" })] }), [A], "/p");
    expect(a).toMatchObject({ failed: 1, status: "failed" });
    expect(a!.failures).toHaveLength(1);
  });

  it("marks a file with a collect error as failed", () => {
    const [a] = groupSuiteByFile(done({ collectErrors: [{ file: A, message: "Cannot find module" }] }), [A], "/p");
    expect(a).toMatchObject({ status: "failed", errors: ["Cannot find module"] });
  });

  it("puts hook errors under their file", () => {
    const state = done({ hookErrors: [{ file: A, phase: "beforeAll", suite: [], message: "boom" }] });
    const [a] = groupSuiteByFile(state, [A], "/p");
    expect(a).toMatchObject({ status: "failed", errors: ["beforeAll: boom"] });
  });

  it("is running while one of its tests runs; a file without rows yet stays pending", () => {
    const state: RunState = { ...initialRunState(), status: "running", rows: [row({ status: "running" })] };
    const [a, b] = groupSuiteByFile(state, [A, B], "/p");
    expect(a!.status).toBe("running");
    expect(b!.status).toBe("pending");
  });

  it("a done file with only passes is passed", () => {
    expect(groupSuiteByFile(done({ rows: [row({}), row({})] }), [A], "/p")[0]!.status).toBe("passed");
  });

  it("a stopped or stalled run never marks a half-run file passed", () => {
    // Stop between tests: one passed, one never ran.
    const half = done({ rows: [row({}), row({ status: "pending" })] });
    expect(groupSuiteByFile(half, [A], "/p")[0]!.status).toBe("pending");
    // Stop during a beforeAll: no test of the file ran at all.
    const none = done({ rows: [row({ status: "pending" }), row({ status: "pending" })] });
    expect(groupSuiteByFile(none, [A], "/p")[0]!).toMatchObject({ status: "pending", passed: 0 });
  });

  it("shows paths relative to the project", () => {
    expect(groupSuiteByFile(initialRunState(), ["/p/tests/x/a.test.ts"], "/p")[0]!.label).toBe("tests/x/a.test.ts");
  });
});
