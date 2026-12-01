import { describe, expect, it } from "bun:test";
import { initialRunState } from "../test-run-model";
import { shouldAutoRun } from "./auto-run";

describe("shouldAutoRun (#47)", () => {
  const run = { state: initialRunState(), at: 1, running: false, stopped: false };

  it("runs on first open of a project with tests", () => expect(shouldAutoRun(undefined, 3)).toBe(true));
  it("not without test files", () => expect(shouldAutoRun(undefined, 0)).toBe(false));
  it("not when this session already has a run, finished or stopped", () => {
    expect(shouldAutoRun(run, 3)).toBe(false);
    expect(shouldAutoRun({ ...run, stopped: true }, 3)).toBe(false);
  });
});
