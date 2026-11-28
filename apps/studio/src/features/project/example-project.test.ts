import { describe, it, expect } from "bun:test";
import { SmartC } from "smartc-signum-compiler";
import { SimulatorTestbed, asHexMessage, type TransactionObj } from "signum-smartc-testbed";
import { FileTypes } from "./filetype-icons";
import { validateScenario } from "@/features/simulator/scenario/scenario-io";
import { EXAMPLE_ENTRY, EXAMPLE_FILES } from "./example-project";
import { lintContract } from "@/features/analysis/lint/lint";

const file = (name: string) =>
  EXAMPLE_FILES.find((f) => f.name === name)!.content;
const contract = () => file("tip-jar.smart.c");

const SIGNA = 1_0000_0000n;
const ACTIVATION = 2500_0000n; // 0.25 SIGNA, the contract's activationAmount
const CONTRACT = 1n; // the testbed deploys the first contract as account 1…
const CREATOR = 555n; // …created by account 555
const ALICE = 1001n;
const BOB = 1002n;
const WITHDRAW = 1n;

const tip = (
  blockheight: number,
  sender: bigint,
  signa: bigint,
): TransactionObj => ({
  blockheight,
  sender,
  recipient: CONTRACT,
  amount: ACTIVATION + signa * SIGNA,
});
const withdrawBy = (blockheight: number, sender: bigint): TransactionObj => ({
  blockheight,
  sender,
  recipient: CONTRACT,
  amount: ACTIVATION,
  messageHex: asHexMessage([WITHDRAW]),
});
const run = (scenario: TransactionObj[]) =>
  new SimulatorTestbed(scenario).loadContract(contract()).runScenario();
const paidTo = (testbed: SimulatorTestbed, account: bigint) =>
  testbed
    .getTransactions()
    .filter((tx) => tx.sender === CONTRACT && tx.recipient === account);

describe("the Tip Jar example", () => {
  it("is the contract, its tests, a scenario and a README, contract first", () => {
    expect(EXAMPLE_FILES.map((f) => [f.name, f.type])).toEqual([
      ["tip-jar.smart.c", FileTypes.SmartC],
      ["tip-jar.test.ts", FileTypes.Test],
      ["tip-jar.scenario.json", FileTypes.Scenario],
      ["README.md", FileTypes.Doc],
    ]);
    expect(EXAMPLE_ENTRY).toBe("tip-jar.smart.c");
  });

  it("compiles", () => {
    expect(() =>
      new SmartC({ language: "C", sourceCode: contract() }).compile(),
    ).not.toThrow();
  });

  it("is lint clean, as the quick start promises (this includes the gas check)", () => {
    const result = lintContract(contract());
    expect(result.compiled).toBe(true);
    expect(result.findings).toEqual([]);
  });

  it("asks for the activation amount its tests and scenario use", () => {
    expect(contract()).toContain("#program activationAmount 0_2500_0000");
  });

  it("ships a scenario the simulator accepts", () => {
    expect(
      validateScenario(JSON.parse(file("tip-jar.scenario.json"))).valid,
    ).toBe(true);
  });

  it("ships tests that load the contract beside them", () => {
    expect(file("tip-jar.test.ts")).toContain('from "./tip-jar.smart.c?raw"');
  });
});

describe("the Tip Jar contract", () => {
  it("records each tip per sender and in total", () => {
    const testbed = run([
      tip(1, ALICE, 2n),
      tip(2, BOB, 1n),
      tip(3, ALICE, 5n),
    ]);
    expect(testbed.getContractMapValue(1n, ALICE)).toBe(7n * SIGNA);
    expect(testbed.getContractMapValue(1n, BOB)).toBe(1n * SIGNA);
    expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
  });

  it("pays the unpaid tips to the creator on withdraw", () => {
    const testbed = run([
      tip(1, ALICE, 2n),
      tip(2, BOB, 1n),
      withdrawBy(3, CREATOR),
    ]);
    expect(paidTo(testbed, CREATOR).map((tx) => tx.amount)).toEqual([
      3n * SIGNA,
    ]);
    expect(testbed.getContractMemoryValue("unpaidTips")).toBe(0n);
    expect(testbed.getContractMemoryValue("totalTips")).toBe(3n * SIGNA);
  });

  it("ignores a withdraw from anyone but the creator", () => {
    const testbed = run([tip(1, ALICE, 2n), withdrawBy(2, BOB)]);
    expect(paidTo(testbed, BOB)).toEqual([]);
    expect(testbed.getContractMemoryValue("unpaidTips")).toBe(2n * SIGNA);
  });
});
