import { describe, expect, it } from "bun:test";
import { SimulatorTestbed } from "signum-smartc-testbed";
import { EXAMPLE_ENTRY, EXAMPLE_FILES } from "@/features/project/example-project";
import { ScSimulatorEngine } from "../engine/simulator-engine";
import type { ScenarioFile } from "./scenario.types";

/*
 * #49's promise: one v3 file, the same outcome in the Studio simulator and in a test.
 * The Tip Jar: three tips, then the creator withdraws (method 1 via messageArr).
 */
const TIP_JAR: ScenarioFile = {
  version: 3,
  creator: "555",
  accounts: [
    { id: "555", balance: "100_0000_0000" },
    { id: "1001", balance: "100_0000_0000" },
    { id: "1002", balance: "100_0000_0000" },
  ],
  transactions: [
    { blockheight: 0, sender: "1001", recipient: "1", amount: "2_2500_0000" },
    { blockheight: 1, sender: "1002", recipient: "1", amount: "1_2500_0000" },
    { blockheight: 2, sender: "1001", recipient: "1", amount: "5_2500_0000" },
    { blockheight: 3, sender: "555", recipient: "1", amount: "2500_0000", messageArr: ["1"] },
  ],
};

const contract = EXAMPLE_FILES.find((f) => f.name === EXAMPLE_ENTRY)!.content;

function viaSimulator() {
  const engine = new ScSimulatorEngine();
  engine.load(contract, TIP_JAR.creator);
  engine.applyScenario(TIP_JAR);
  const lastBlock = Math.max(...TIP_JAR.transactions.map((t) => Number(t.blockheight))) + 2;
  for (let block = 1; block <= lastBlock; block++) {
    if (block > 1) engine.forgeNextBlock();
    engine.continue();
  }
  const state = engine.getState();
  return {
    memory: { totalTips: state.memory.totalTips, unpaidTips: state.memory.unpaidTips },
    maps: state.maps.map((m) => `${m.k1}/${m.k2}=${m.value}`).sort(),
    sent: engine
      .getLedger()
      .transactions.filter((t) => t.sender === "contract")
      .map((t) => `${t.recipient}:${t.amount}`),
  };
}

function viaTestbed() {
  const testbed = new SimulatorTestbed()
    .loadContract(contract, { contractId: 1n, creator: 555n })
    .runScenario(TIP_JAR.transactions as never);
  return {
    memory: {
      totalTips: String(testbed.getContractMemoryValue("totalTips")),
      unpaidTips: String(testbed.getContractMemoryValue("unpaidTips")),
    },
    maps: testbed
      .getContractMap()
      .map((m) => `${m.k1}/${m.k2}=${m.value}`)
      .sort(),
    sent: testbed
      .getTransactions()
      .filter((t) => t.sender === 1n)
      .map((t) => `${t.recipient}:${t.amount}`),
  };
}

describe("one v3 scenario, two runners (#49)", () => {
  it("the Tip Jar scenario gives the same result in the simulator and the testbed", () => {
    const simulator = viaSimulator();
    const testbed = viaTestbed();
    expect(simulator).toEqual(testbed);
    // And it is a real run, not two empty ones that happen to match.
    expect(Number(testbed.memory.totalTips)).toBeGreaterThan(0);
    expect(testbed.sent).toHaveLength(1);
  });
});
