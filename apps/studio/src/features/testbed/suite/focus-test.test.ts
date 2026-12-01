import { describe, expect, it } from "bun:test";
import type { TestRow } from "../test-run-model";
import { focusTarget } from "./focus-test";

const row = (id: string, line?: number): TestRow => ({ id, name: id, path: [id], file: "/p/a.test.ts", status: "failed", logs: [], line });

describe("focusTarget (#47)", () => {
  const rows = [row("f#1", 4), row("f#2", 12), row("f#3")];

  it("finds the test picked on the suite page, with its line", () => expect(focusTarget(rows, "f#2")).toEqual({ id: "f#2", line: 12 }));
  it("a test without a resolved line is still selected", () => expect(focusTarget(rows, "f#3")).toEqual({ id: "f#3" }));
  it("nothing for an unknown test", () => expect(focusTarget(rows, "missing")).toBeNull());
  it("nothing without a hint", () => expect(focusTarget(rows, undefined)).toBeNull());
});
