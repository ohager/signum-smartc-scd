import { describe, expect, it } from "bun:test";
import { methodChoices, methodDefines, resolveMethod } from "./method-names";

const defs = (src: string) => methodDefines(src);

describe("method names (#50)", () => {
  it("resolveMethod unique", () => {
    expect(resolveMethod("1", defs("#define WITHDRAW 1"))).toEqual({ name: "WITHDRAW", others: [] });
  });
  it("resolveMethod prefers unprefixed", () => {
    expect(resolveMethod("1", defs("#define MAP_TIPS 1\n#define WITHDRAW 1"))).toEqual({ name: "WITHDRAW", others: [] });
  });
  it("resolveMethod with only prefixed matches", () => {
    expect(resolveMethod("1", defs("#define MAP_TIPS 1"))).toEqual({ name: "MAP_TIPS", others: [] });
  });
  it("resolveMethod several candidates", () => {
    expect(resolveMethod("2", defs("#define A 2\n#define B 2"))).toEqual({ name: "A", others: ["B"] });
  });
  it("resolveMethod matches hex and negative defines", () => {
    const d = defs("#define WITHDRAW 0x10\n#define BACK -3");
    expect(resolveMethod("16", d)?.name).toBe("WITHDRAW");
    expect(resolveMethod("-3", d)?.name).toBe("BACK");
  });
  it("resolveMethod no match", () => {
    expect(resolveMethod("9", defs("#define A 2"))).toBeNull();
  });
  it("methodDefines skips function-like macros and non-literals", () => {
    expect(defs('#define F(x) x\n#define S "abc"\n#define E (1+2)\n#define OK 7').map((d) => d.name)).toEqual(["OK"]);
  });
  it("methodDefines reads values as signed decimals in source order", () => {
    expect(defs("#define B 0x10\n#define A 3")).toEqual([
      { name: "B", value: "16", line: 1 },
      { name: "A", value: "3", line: 2 },
    ]);
  });
  it("methodChoices drops prefixed defines", () => {
    const d = defs("#define MAP_X 1\n#define ERROR_Y 2\n#define STATUS_Z 3\n#define TESTBED_W 4\n#define GO 5");
    expect(methodChoices(d).map((m) => m.name)).toEqual(["GO"]);
  });
});
