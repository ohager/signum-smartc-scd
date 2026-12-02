import { describe, expect, it } from "bun:test";
import { SimulatorTestbed } from "signum-smartc-testbed";
import { EXAMPLE_ENTRY, EXAMPLE_FILES } from "@/features/project/example-project";
import { ScSimulatorEngine } from "../engine/simulator-engine";
import type { ScenarioFile } from "./scenario.types";
import { parseScenario } from "./scenario-io";

/*
 * #49's promise: one v3 file, the same outcome in the Studio simulator and in a test.
 * The Tip Jar's own scenario: three tips, then the creator withdraws (method 1 via messageArr).
 */
// The scenario the Tip Jar example ships, so this also proves the shipped file.
const TIP_JAR: ScenarioFile = parseScenario(EXAMPLE_FILES.find((f) => f.name === "tip-jar.scenario.json")!.content);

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
