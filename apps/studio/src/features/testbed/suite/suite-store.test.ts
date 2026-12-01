import { describe, expect, it } from "bun:test";
import { createStore } from "jotai";
import type { ExecuteTestRunOptions } from "../execute-test-run";
import { initialRunState, type RunState } from "../test-run-model";
import { latestRunAtom, tracesAtom, type LatestRun } from "../test-trace-store";
import { createSuiteRunner, editorHandoff, pickSuiteRun, suiteRunsAtom, type SuiteRun } from "./suite-store";

const running = (n: number): RunState => ({ ...initialRunState(), status: "running", durationMs: n });
const finished = (n: number): RunState => ({ ...initialRunState(), status: "done", durationMs: n });

function harness() {
  const store = createStore();
  const calls: { projectId: string; options: ExecuteTestRunOptions; onState: (s: RunState) => void; resolve: (s: RunState) => void }[] = [];
  const recorded: [string, RunState][] = [];
  let clock = 1000;
  const runner = createSuiteRunner({
    store,
    execute: (projectId, options, onState) =>
      new Promise<RunState>((resolve) => calls.push({ projectId, options, onState, resolve })),
    recordVerdicts: (projectId, state) => recorded.push([projectId, state]),
    now: () => clock++,
  });
  const runOf = (id: string) => store.get(suiteRunsAtom)[id];
  const settle = () => new Promise((r) => setTimeout(r, 0));
  return { store, calls, recorded, runner, runOf, settle };
}

describe("suite runner (#47)", () => {
  it("start publishes live state to the suite and to latestRunAtom", () => {
    const h = harness();
    h.runner.start("p");
    h.calls[0]!.onState(running(1));
    expect(h.runOf("p")).toEqual({ state: running(1), at: 1000, running: true, stopped: false });
    expect(h.store.get(latestRunAtom)).toEqual({ projectFolderId: "p", entryPaths: [], state: running(1), at: 1000, source: "user" });
    h.calls[0]!.onState(running(2));
    expect(h.store.get(latestRunAtom)!.at).toBe(1000);
    expect(h.runOf("p")!.at).toBe(1000);
  });

  it("shows the run as running from the moment it starts, before the first update", () => {
    // Loading Monaco can take a while; the page must not say "Not run yet" meanwhile.
    const h = harness();
    h.runner.start("p");
    expect(h.runOf("p")).toEqual({ state: initialRunState(), at: 1000, running: true, stopped: false });
  });

  it("records verdicts and clears running when the run ends", async () => {
    const h = harness();
    h.runner.start("p");
    h.calls[0]!.onState(finished(3));
    h.calls[0]!.resolve(finished(3));
    await h.settle();
    expect(h.recorded).toEqual([["p", finished(3)]]);
    expect(h.runOf("p")).toMatchObject({ running: false, stopped: false, state: finished(3) });
  });

  it("ignores start while running", () => {
    const h = harness();
    h.runner.start("p");
    h.runner.start("p");
    expect(h.calls).toHaveLength(1);
  });

  it("stop aborts, keeps partial results, marks stopped and records nothing", async () => {
    const h = harness();
    h.runner.start("p");
    h.calls[0]!.onState(running(4));
    h.runner.stop("p");
    expect(h.calls[0]!.options.signal!.aborted).toBe(true);
    h.calls[0]!.resolve(finished(4));
    await h.settle();
    expect(h.runOf("p")).toMatchObject({ running: false, stopped: true });
    expect(h.recorded).toEqual([]);
  });

  it("a new run after stop starts clean", async () => {
    const h = harness();
    h.runner.start("p");
    h.runner.stop("p");
    h.calls[0]!.resolve(finished(1));
    await h.settle();
    h.runner.start("p");
    expect(h.calls).toHaveLength(2);
    h.calls[1]!.onState(running(9));
    expect(h.runOf("p")).toEqual({ state: running(9), at: expect.any(Number), running: true, stopped: false });
  });

  it("a run whose execute rejects ends instead of staying running", async () => {
    const h = harness();
    const store = createStore();
    const runner = createSuiteRunner({ store, execute: () => Promise.reject(new Error("no monaco")), recordVerdicts: () => {}, now: () => 1 });
    runner.start("p");
    await h.settle();
    expect(store.get(suiteRunsAtom)["p"]).toMatchObject({ running: false });
    runner.start("p"); // and the project can run again
    await h.settle();
    expect(store.get(suiteRunsAtom)["p"]).toMatchObject({ running: false });
  });

  it("keeps runs per project", () => {
    const h = harness();
    h.runner.start("a");
    h.runner.start("b");
    h.calls[0]!.onState(running(1));
    h.calls[1]!.onState(running(2));
    expect(h.runOf("a")!.state).toEqual(running(1));
    expect(h.runOf("b")!.state).toEqual(running(2));
  });

  it("keeps the run when the consumer goes away", async () => {
    // The runner holds the run; nothing about it depends on a page being mounted.
    const h = harness();
    h.runner.start("p");
    h.calls[0]!.onState(running(1));
    h.calls[0]!.resolve(finished(2));
    await h.settle();
    expect(h.runOf("p")!.state).toEqual(finished(2));
  });

  it("stores test traces and resets them at start", () => {
    const h = harness();
    h.store.set(tracesAtom, { old: {} as never });
    h.runner.start("p");
    expect(h.store.get(tracesAtom)).toEqual({});
    h.calls[0]!.options.onEvent!({ type: "test:end", id: "t1", status: "passed", durationMs: 1, trace: { "/p/a.ts": {} } } as never);
    expect(h.store.get(tracesAtom)).toEqual({ t1: { "/p/a.ts": {} } } as never);
  });
});

describe("pickSuiteRun", () => {
  const stored: SuiteRun = { state: finished(1), at: 100, running: false, stopped: false };
  const latest = (over: Partial<LatestRun>): LatestRun => ({
    projectFolderId: "p",
    entryPaths: [],
    state: running(5),
    at: 200,
    source: "assistant",
    ...over,
  });
  const same = (id: string) => id === "p";

  it("keeps the stored run without a newer all-files run of this project", () => {
    expect(pickSuiteRun(stored, null, same)).toBe(stored);
    expect(pickSuiteRun(stored, latest({ projectFolderId: "q" }), same)).toBe(stored);
    expect(pickSuiteRun(stored, latest({ entryPaths: ["/p/a.test.ts"] }), same)).toBe(stored);
    expect(pickSuiteRun(stored, latest({ at: 50 }), same)).toBe(stored);
  });

  it("shows a newer all-files run, e.g. the assistant's", () => {
    expect(pickSuiteRun(stored, latest({}), same)).toEqual({ state: running(5), at: 200, running: true, stopped: false });
    expect(pickSuiteRun(undefined, latest({ state: finished(2) }), same)).toEqual({ state: finished(2), at: 200, running: false, stopped: false });
  });
});

describe("editorHandoff", () => {
  // Clicking a failure on the page: the editor reads the run from latestRunAtom, which
  // another run (another project's suite, the assistant) may have taken meanwhile.
  const run: SuiteRun = { state: finished(1), at: 100, running: false, stopped: false };
  const same = (id: string) => id === "p";
  const mine: LatestRun = { projectFolderId: "p", entryPaths: [], state: finished(1), at: 100, source: "user" };

  it("leaves latestRunAtom alone while it still holds this run", () => {
    expect(editorHandoff(mine, run, "p", same)).toBeNull();
  });

  it("hands this run back when another run took the slot", () => {
    const expected: LatestRun = { projectFolderId: "p", entryPaths: [], state: finished(1), at: 100, source: "user" };
    expect(editorHandoff(null, run, "p", same)).toEqual(expected);
    expect(editorHandoff({ ...mine, projectFolderId: "q", at: 200 }, run, "p", same)).toEqual(expected);
    expect(editorHandoff({ ...mine, entryPaths: ["/p/a.test.ts"], at: 200, source: "assistant" }, run, "p", same)).toEqual(expected);
  });

  it("nothing to hand over without a run", () => {
    expect(editorHandoff(null, undefined, "p", same)).toBeNull();
  });
});
