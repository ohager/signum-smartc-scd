import { describe, it, expect, beforeEach } from "bun:test";
import { createScenarioTools, MAX_MAP_ENTRIES, MAX_REPORTED_BLOCKS } from "./scenario-tools";
import { compileErrors } from "./build-tools";
import { AssistantFailure } from "./errors";
import { createTestFs } from "./test-fs";
import { ScSimulatorEngine } from "@/features/simulator/engine/simulator-engine";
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

  it("runs a v3 file the same way, counting blocks from its blockheights (#49)", async () => {
    await fs.addFile(
      p,
      "three.scenario.json",
      "scenario",
      `{ "version": 3, "accounts": [{ "id": "1001", "balance": "100_0000_0000" }], "transactions": [
        { "blockheight": 0, "sender": "1001", "recipient": "7", "amount": "5_0000_0000" },
        { "blockheight": 1, "sender": "1001", "recipient": "7", "amount": "3_0000_0000" } ] }`,
    );
    const r = (await tools.run_scenario({ path: "/p/three.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.blocks.map((b) => b.block)).toEqual([1, 2, 3]);
    expect(r.final.memory.total).toBe(String(5_0000_0000 - 1000 + 3_0000_0000 - 1000));
  });

  it("compiles with the scenario's initializers, reporting the user's lines (review)", async () => {
    const OWNER = "#pragma maxAuxVars 2\nlong owner;\nvoid main() { owner = TESTBED_owner; }";
    const q = await fs.createFolder(fs.rootFolderId, "q");
    await fs.addFile(q, "owner.smart.c", "smartc", OWNER);
    const scenario = '{ "version": 3, "initializers": { "owner": 600 }, "transactions": [{ "blockheight": 0, "sender": "1001", "recipient": "999", "amount": "5_0000_0000" }] }';
    await fs.addFile(q, "init.scenario.json", "scenario", scenario);
    const r = (await tools.run_scenario({ path: "/q/init.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run, got " + JSON.stringify(r.errors));
    expect(r.final.memory.owner).toBe("600");

    const contract = fs.getFileIdByPath("/q/owner.smart.c")!;
    await fs.saveFile(contract, OWNER.replace("owner = TESTBED_owner;", "owner = TESTBED_owner +;"));
    const broken = (await tools.run_scenario({ path: "/q/init.scenario.json" })).result;
    if (broken.ok) throw new Error("expected compile errors");
    expect(broken.errors[0]!.line).toBe(3);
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
    expect(r.blocks[0]!.steps).toBeGreaterThan(0);
  });

  it("reports the contract's map entries after the run (#59)", async () => {
    const q = await fs.createFolder(fs.rootFolderId, "m");
    await fs.addFile(q, "m.smart.c", "smartc", "#pragma maxAuxVars 3\n#program activationAmount 1000\nlong txid;\nvoid main() {\n  while ((txid = getNextTx()) != 0) { setMapValue(1, getSender(txid), getAmount(txid)); }\n}");
    await fs.addFile(q, "two.scenario.json", "scenario", SCENARIO);
    const r = (await tools.run_scenario({ path: "/m/two.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run, got " + JSON.stringify(r.errors));
    // The second deposit overwrites the first: one entry per sender.
    expect(r.final.maps).toEqual([{ k1: "1", k2: "1001", value: String(3_0000_0000 - 1000) }]);
    expect(r.truncated).toBe(false);
  });

  it("reports an empty map for a contract that writes none (#59)", async () => {
    const r = (await tools.run_scenario({ path: "/p/two.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.final.maps).toEqual([]);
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
  it("caps the map entries it reports, and says so (#59)", async () => {
    await fs.addFile(p, "many.smart.c", "smartc", `#pragma maxAuxVars 3\nlong i;\nvoid main() { for (i = 0; i < ${MAX_MAP_ENTRIES + 5}; i++) { setMapValue(1, i, i); } }`);
    await fs.addFile(p, "two.scenario.json", "scenario", SCENARIO);
    const r = (await tools.run_scenario({ path: "/p/two.scenario.json", extraBlocks: 0 })).result;
    if (!r.ok) throw new Error("expected a run, got " + JSON.stringify(r.errors));
    expect(r.final.maps).toHaveLength(MAX_MAP_ENTRIES);
    expect(r.truncated).toBe(true);
  });

  it("needs a contract in the project", async () => {
    await fs.addFile(p, "two.scenario.json", "scenario", SCENARIO);
    expect((await failure(tools.run_scenario({ path: "/p/two.scenario.json" }))).code).toBe("file_not_found");
  });

  it("stops a contract that loops forever at the per-block step limit", async () => {
    await fs.addFile(p, "loop.smart.c", "smartc", "#pragma maxAuxVars 1\nlong a;\nvoid main() { while (true) { a++; } }");
    await fs.addFile(
      p,
      "rich.scenario.json",
      "scenario",
      '{ "version": 2, "creator": "555", "accounts": [{ "id": "1001", "balance": "1000000_0000_0000" }], "transactions": [{ "block": 1, "sender": "1001", "amount": "100000_0000_0000" }] }',
    );
    const r = (await tools.run_scenario({ path: "/p/rich.scenario.json", extraBlocks: 100 })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0]!.status).toBe("error");
    expect(r.blocks[0]!.error).toContain("step limit");
    // Runs the VM to its 100 000-step limit: ~2 s on its own, over Bun's 5 s
    // default under a loaded pre-push run.
  }, 30_000);

  it("caps the blocks it runs and reports, and says so", async () => {
    await fs.addFile(p, "c.smart.c", "smartc", SUMMER);
    await fs.addFile(
      p,
      "far.scenario.json",
      "scenario",
      '{ "version": 2, "creator": "555", "accounts": [{ "id": "1001", "balance": "100_0000_0000" }], "transactions": [{ "block": 5000, "sender": "1001", "amount": "1_0000_0000" }] }',
    );
    const r = (await tools.run_scenario({ path: "/p/far.scenario.json" })).result;
    if (!r.ok) throw new Error("expected a run");
    expect(r.truncated).toBe(true);
    expect(r.blocks.length).toBe(MAX_REPORTED_BLOCKS);
  });
});
