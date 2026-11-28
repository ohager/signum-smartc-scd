import { describe, it, expect, beforeEach } from "bun:test";
import { createScenarioTools } from "./scenario-tools";
import { compileErrors } from "./build-tools";
import { AssistantFailure } from "./errors";
import { createTestFs } from "./test-fs";
import { ScSimulatorEngine } from "@/features/simulator/engine/simulator-engine";
import type { DebugState, SimulatorEngine } from "@/features/simulator/engine/engine.types";
import type { FileSystem } from "@/lib/file-system/file-system";

const SUMMER = `#pragma maxAuxVars 3
#program activationAmount 1000
long total, txid;
void main() {
  while ((txid = getNextTx()) != 0) { total += getAmount(txid); }
}`;

/* JSON5 on purpose: the scenario editor accepts comments and _ separators, so must run_scenario. */
const SCENARIO = `{
  version: 2, creator: "555",
  accounts: [{ id: "1001", balance: "100_0000_0000" }], // funded sender
  transactions: [
    { block: 1, sender: "1001", amount: "5_0000_0000" },
    { block: 2, sender: "1001", amount: "3_0000_0000" },
  ],
}`;

let fs: FileSystem;
let p: string;
let tools: ReturnType<typeof createScenarioTools>;

beforeEach(async () => {
  fs = createTestFs().fs;
  p = await fs.createFolder(fs.rootFolderId, "p");
  tools = createScenarioTools({ fs, createEngine: () => new ScSimulatorEngine(), compile: compileErrors });
});

async function failure(promise: Promise<unknown>): Promise<AssistantFailure> {
  try {
    await promise;
  } catch (e) {
    expect(e).toBeInstanceOf(AssistantFailure);
    return e as AssistantFailure;
  }
  throw new Error("did not throw");
}

describe("run_scenario", () => {
  beforeEach(async () => {
    await fs.addFile(p, "summer.smart.c", "smartc", SUMMER);
    await fs.addFile(p, "two.scenario.json", "scenario", SCENARIO);
  });

  it("runs up to the last transaction's block plus one and reports every block", async () => {
    const r = (await tools.run_scenario({ path: "/p/two.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.blocks.map((b) => b.block)).toEqual([1, 2, 3]);
    expect(r.blocks.every((b) => b.status === "finished")).toBe(true);
    // Each amount arrives minus the 1000 NQT activation amount the contract keeps for fees.
    expect(r.final.memory.total).toBe(String(5_0000_0000 - 1000 + 3_0000_0000 - 1000));
    expect(r.ledger.transactions.map((t) => t.amount)).toEqual(["500000000", "300000000"]);
    expect(r.truncated).toBe(false);
  });

  it("honours extraBlocks", async () => {
    const r = (await tools.run_scenario({ path: "/p/two.scenario.json", extraBlocks: 0 })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.blocks).toHaveLength(2);
  });

  it("returns compile errors instead of running a broken contract", async () => {
    await fs.saveFile(fs.getFileIdByPath("/p/summer.smart.c")!, "void main() { x = ; }");
    const r = (await tools.run_scenario({ path: "/p/two.scenario.json" })).result;
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors[0]!.line).toBeGreaterThan(0);
  });

  it("refuses a file that is not a scenario", async () => {
    expect((await failure(tools.run_scenario({ path: "/p/summer.smart.c" }))).code).toBe("path_not_allowed");
  });

  it("refuses an invalid scenario with invalid_content", async () => {
    await fs.addFile(p, "bad.scenario.json", "scenario", '{"version":1}');
    expect((await failure(tools.run_scenario({ path: "/p/bad.scenario.json" }))).code).toBe("invalid_content");
  });
});

describe("run_scenario edge cases", () => {
  it("needs a contract in the project", async () => {
    await fs.addFile(p, "two.scenario.json", "scenario", SCENARIO);
    expect((await failure(tools.run_scenario({ path: "/p/two.scenario.json" }))).code).toBe("file_not_found");
  });

  it("ends the run with an error when the contract does not finish its block", async () => {
    await fs.addFile(p, "c.smart.c", "smartc", SUMMER);
    await fs.addFile(p, "two.scenario.json", "scenario", SCENARIO);
    const state = { status: "running", memory: {}, balance: "0", steps: 0, emittedTx: [] } as unknown as DebugState;
    const stuck = {
      load() {},
      applyScenario() {},
      continue: () => state,
      forgeNextBlock: () => state,
      getState: () => state,
      getLedger: () => ({ currentBlock: 1, accounts: [], transactions: [] }),
    } as unknown as SimulatorEngine;
    const t = createScenarioTools({ fs, createEngine: () => stuck, compile: () => null });
    const r = (await t.run_scenario({ path: "/p/two.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0]!.status).toBe("error");
    expect(r.blocks[0]!.error).toContain("step limit");
  });
});
