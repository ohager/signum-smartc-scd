import { FileTypes } from "./filetype-icons";

/**
 * The "Start with an example" project: a Tip Jar.
 *
 * Purpose-written for newcomers and for the docs' quick start, which walks
 * through these exact files — change them together. Small on purpose: it shows
 * the transaction loop, a message with a method code, a map, sending SIGNA and
 * a creator-only action, and nothing else. `example-project.test.ts` compiles
 * the contract and runs its behaviour through the testbed, so a compiler or
 * testbed upgrade that breaks it fails before a release.
 */

export interface ExampleFile {
  name: string;
  type: FileTypes;
  content: string;
}

/** The file the Studio opens after creating the project. */
export const EXAMPLE_ENTRY = "tip-jar.smart.c";

const CONTRACT = `#program name TipJar
#program description A tip jar: anyone can send SIGNA as a tip, the creator collects them.
#program activationAmount 0_2500_0000

#pragma maxAuxVars 3
#pragma optimizationLevel 3
#pragma version 2.3.0

// A smart contract runs when a transaction reaches it. Every transaction must
// carry at least the activation amount above (0.25 SIGNA): it pays for running
// the contract. Whatever is sent on top of that is the tip.

// ---- METHOD CODES ----
// The first number of a message says what the sender wants.
// No message at all simply means: "here is a tip".
#define WITHDRAW 1

// ---- MAP KEYS ----
// The map is the contract's key/key/value storage. Anyone can read it.
// key1 = TIPS_BY_SENDER, key2 = the sender's account id → their total tips.
#define TIPS_BY_SENDER 1

// ---- STATE ----
long creator;      // who deployed the contract; only they can withdraw
long totalTips;    // every tip ever received
long unpaidTips;   // tips not yet withdrawn by the creator

struct TXINFO {
    long txId;
    long sender;
    long amount;
    long message[4];
} currentTx;

// Code outside main() runs once, on the contract's first activation.
creator = getCreator();
totalTips = 0;
unpaidTips = 0;

void main(void) {
    // Handle every transaction that arrived since the last run, one by one.
    while ((currentTx.txId = getNextTx()) != 0) {
        currentTx.sender = getSender(currentTx.txId);
        currentTx.amount = getAmount(currentTx.txId); // what was sent above the activation amount
        readMessage(currentTx.txId, 0, currentTx.message);

        if (currentTx.amount > 0) {
            recordTip();
        }
        if (currentTx.message[0] == WITHDRAW) {
            withdraw();
        }
    }
}

void recordTip(void) {
    long previous = getMapValue(TIPS_BY_SENDER, currentTx.sender);
    setMapValue(TIPS_BY_SENDER, currentTx.sender, previous + currentTx.amount);
    totalTips += currentTx.amount;
    unpaidTips += currentTx.amount;
}

void withdraw(void) {
    // Anyone can send the message, but only the creator gets paid.
    // A contract never throws: an unauthorised request is simply ignored.
    if (currentTx.sender != creator) {
        return;
    }
    // Check the funds before sending: a send the contract cannot cover would
    // stop it until more SIGNA arrives.
    if (getCurrentBalance() >= unpaidTips) {
        sendAmount(unpaidTips, creator);
        unpaidTips = 0;
    }
}

// Runs only if something goes badly wrong (a fault the contract cannot
// recover from). Without it, the contract would stay dead with the tips
// locked inside; this hands everything to the creator and stops instead.
void catch(void) {
    if (getCurrentBalance() > 0) {
        sendBalance(creator);
    }
    exit;
}
`;

const TESTS = `import { describe, it, expect } from "vitest";
import { SimulatorTestbed, asHexMessage, type TransactionObj } from "signum-smartc-testbed";
import ContractCode from "./tip-jar.smart.c?raw";

// Amounts are in planck: 1 SIGNA = 1_0000_0000.
const SIGNA = 1_0000_0000n;
const ACTIVATION = 2500_0000n; // 0.25 SIGNA, as in #program activationAmount

// The testbed deploys the contract as account 1, created by account 555.
const CONTRACT = 1n;
const CREATOR = 555n;
const ALICE = 1001n;
const BOB = 1002n;

const WITHDRAW = 1n; // the method code from the contract
const TIPS_BY_SENDER = 1n; // the map key from the contract

// A tip: the activation amount plus the tip itself.
const tip = (blockheight: number, sender: bigint, signa: bigint): TransactionObj => ({
  blockheight,
  sender,
  recipient: CONTRACT,
  amount: ACTIVATION + signa * SIGNA,
});

// A withdraw request: just the activation amount, with the method code as message.
const withdrawBy = (blockheight: number, sender: bigint): TransactionObj => ({
  blockheight,
  sender,
  recipient: CONTRACT,
  amount: ACTIVATION,
  messageHex: asHexMessage([WITHDRAW]),
});

// Runs a list of transactions against a freshly deployed contract.
const run = (scenario: TransactionObj[]) =>
  new SimulatorTestbed(scenario).loadContract(ContractCode).runScenario();

// The payments the contract sent to an account.
const paidTo = (testbed: SimulatorTestbed, account: bigint) =>
  testbed.getTransactions().filter((tx) => tx.sender === CONTRACT && tx.recipient === account);

describe("tip-jar", () => {
  it("records each tip per sender and in total", () => {
    const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), tip(3, ALICE, 5n)]);

    expect(testbed.getContractMapValue(TIPS_BY_SENDER, ALICE)).toBe(7n * SIGNA);
    expect(testbed.getContractMapValue(TIPS_BY_SENDER, BOB)).toBe(1n * SIGNA);
    expect(testbed.getContractMemoryValue("totalTips")).toBe(8n * SIGNA);
  });

  it("pays the unpaid tips to the creator on withdraw", () => {
    const testbed = run([tip(1, ALICE, 2n), tip(2, BOB, 1n), withdrawBy(3, CREATOR)]);

    expect(paidTo(testbed, CREATOR).map((tx) => tx.amount)).toEqual([3n * SIGNA]);
    expect(testbed.getContractMemoryValue("unpaidTips")).toBe(0n);
  });

  it("ignores a withdraw from anyone but the creator", () => {
    const testbed = run([tip(1, ALICE, 2n), withdrawBy(2, BOB)]);

    expect(paidTo(testbed, BOB)).toEqual([]);
    expect(testbed.getContractMemoryValue("unpaidTips")).toBe(2n * SIGNA);
  });
});
`;

const SCENARIO = `{
  "version": 3,
  "creator": "555",
  "accounts": [
    { "id": "555", "balance": "100_0000_0000" },
    { "id": "1001", "balance": "100_0000_0000" },
    { "id": "1002", "balance": "100_0000_0000" }
  ],
  "transactions": [
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "2_2500_0000" },
    { "blockheight": 1, "sender": "1002", "recipient": "1", "amount": "1_2500_0000" },
    { "blockheight": 2, "sender": "1001", "recipient": "1", "amount": "5_2500_0000" },
    { "blockheight": 3, "sender": "555", "recipient": "1", "amount": "2500_0000", "messageArr": ["1"] }
  ]
}
`;

const README = `# Tip Jar

Anyone can send SIGNA to this contract as a tip. It remembers how much each
sender has tipped and how much has come in overall. The account that deployed
the contract, the creator, sends it a message with the method code \`1\` to
collect the tips received so far.

This project goes with the quick start of the SmartC Studio docs, which walks
through it step by step: write, test, simulate and deploy —
https://docs.smartc-studio.signum-network.dev/quick-start/
`;

/** Contract first: it is what the project opens on. */
export const EXAMPLE_FILES: readonly ExampleFile[] = [
  { name: EXAMPLE_ENTRY, type: FileTypes.SmartC, content: CONTRACT },
  { name: "tip-jar.test.ts", type: FileTypes.Test, content: TESTS },
  { name: "tip-jar.scenario.json", type: FileTypes.Scenario, content: SCENARIO },
  { name: "README.md", type: FileTypes.Doc, content: README },
];
