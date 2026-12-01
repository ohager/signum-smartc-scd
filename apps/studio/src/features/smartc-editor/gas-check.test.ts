import { describe, expect, it } from "bun:test";
import { fixture } from "@/features/analysis/lint/__fixtures__/load";
import { gasReport } from "@/features/analysis/gas/gas-report";
import type { GasResult } from "@/features/analysis/worker/analysis-client";
import { GAS_OWNER, clearGasCheck, runGasCheck } from "./gas-check";

/* Monaco's slice: a model with a version, and the marker store per owner. */
function fakes(source: string) {
  let version = 1;
  let disposed = false;
  const markers = new Map<string, unknown[]>();
  const model = {
    uri: { toString: () => "file:///p/c.smart.c" },
    getValue: () => source,
    getVersionId: () => version,
    isDisposed: () => disposed,
  };
  const monaco = {
    MarkerSeverity: { Error: 8, Warning: 4, Info: 2 },
    editor: { setModelMarkers: (_m: unknown, owner: string, list: unknown[]) => void markers.set(owner, list) },
  };
  return { model, monaco, markers, edit: () => version++, dispose: () => (disposed = true) };
}

const clientFor = (result: GasResult | null) => ({
  requested: [] as string[],
  gas(key: string, source: string) {
    this.requested.push(key + "|" + source.length);
    return Promise.resolve(result);
  },
});

describe("runGasCheck (#55)", () => {
  it("sets the gas warning under its own owner and reports it", async () => {
    const source = fixture("activation-below-gas-fires");
    const f = fakes(source);
    const check = await runGasCheck(f.monaco as never, f.model as never, clientFor(gasReport(source)));
    expect(check?.state).toBe("warning");
    expect(check?.state === "warning" && check.message).toContain("heavy");
    expect(f.markers.get(GAS_OWNER)).toHaveLength(1);
  });

  it("reports the worst case against the activation amount when it is covered", async () => {
    const source = fixture("activation-below-gas-quiet");
    const f = fakes(source);
    const check = await runGasCheck(f.monaco as never, f.model as never, clientFor(gasReport(source)));
    // The fixture has no switch dispatcher, so its worst case is a lower bound.
    expect(check).toMatchObject({ state: "ok", activation: "1.00", atLeast: true });
    expect(check?.state === "ok" && check.worstCase).toMatch(/^\d+\.\d{2,}$/);
    expect(f.markers.get(GAS_OWNER)).toEqual([]);
  });

  it("reports a failed analysis with its reason, without markers", async () => {
    const f = fakes("not a contract");
    const check = await runGasCheck(f.monaco as never, f.model as never, clientFor(gasReport("not a contract")));
    expect(check).toMatchObject({ state: "failed" });
    expect(check?.state === "failed" && check.message.length).toBeGreaterThan(0);
    expect(f.markers.get(GAS_OWNER)).toEqual([]);
  });

  it("drops a result for a version the user has edited past", async () => {
    const source = fixture("activation-below-gas-fires");
    const f = fakes(source);
    const client = clientFor(gasReport(source));
    const pending = runGasCheck(f.monaco as never, f.model as never, client);
    f.edit();
    expect(await pending).toBeNull();
    expect(f.markers.has(GAS_OWNER)).toBe(false);
  });

  it("returns null when the client gives no answer (superseded or worker failure)", async () => {
    const f = fakes("x");
    expect(await runGasCheck(f.monaco as never, f.model as never, clientFor(null))).toBeNull();
  });

  it("clearGasCheck empties the gas markers only", () => {
    const f = fakes("x");
    clearGasCheck(f.monaco as never, f.model as never);
    expect(f.markers.get(GAS_OWNER)).toEqual([]);
  });
});
