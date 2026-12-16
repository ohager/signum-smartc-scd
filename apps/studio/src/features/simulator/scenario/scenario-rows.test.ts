import { describe, expect, it } from "bun:test";
import JSON5 from "json5";
import { doc, FIXTURE, lineDiff } from "./scenario-edits.fixture";
import { transactionDescriptions } from "./scenario-doc";
import { upgradeScenario } from "./scenario-v3";
import {
  addTransaction,
  convertToV3,
  deleteTransaction,
  duplicateTransaction,
  removeAccount,
  setAccount,
  setContractId,
  setDescription,
} from "./scenario-edits";

const lines = FIXTURE.split("\n");

describe("scenario-edits: rows, descriptions, accounts, v2 (#50)", () => {
  it("deleteTransaction removes its description", () => {
    const out = deleteTransaction(FIXTURE, 1);
    expect(doc(out).scenario.transactions.map((t) => t.blockheight)).toEqual([0, 2]);
    expect(lineDiff(FIXTURE, out)).toEqual({ removed: [lines[6]!, lines[7]!], added: [] });
  });
  it("deleteTransaction of the first element keeps the next one's description", () => {
    const out = deleteTransaction(FIXTURE, 0);
    expect(transactionDescriptions(out)).toEqual(["second", ""]);
    expect(lineDiff(FIXTURE, out)).toEqual({ removed: [lines[4]!, lines[5]!], added: [] });
  });
  it("deleteTransaction of the last element keeps valid JSON", () => {
    const out = deleteTransaction(FIXTURE, 2);
    expect(doc(out).scenario.transactions).toHaveLength(2);
    expect(out).not.toMatch(/,\s*\]/);
  });
  it("deleteTransaction of the only element leaves an empty list", () => {
    const one = deleteTransaction(deleteTransaction(FIXTURE, 2), 1);
    const out = deleteTransaction(one, 0);
    expect(doc(out).scenario.transactions).toEqual([]);
    expect(out).not.toContain("first");
  });
  it("duplicateTransaction copies the object without its comment", () => {
    const out = duplicateTransaction(FIXTURE, 0);
    expect(lineDiff(FIXTURE, out)).toEqual({ removed: [], added: [lines[5]!] });
    expect(transactionDescriptions(out)).toEqual(["first", "", "second", ""]);
  });
  it("addTransaction after a row copies block, sender and recipient", () => {
    const out = addTransaction(FIXTURE, 1);
    expect(doc(out).scenario.transactions[2]).toEqual({ blockheight: 1, sender: "601", recipient: "1", amount: "0" });
    expect(lineDiff(FIXTURE, out).removed).toEqual([]);
  });
  it("addTransaction into an empty list", () => {
    const empty = `{\n  "version": 3,\n  "creator": "600",\n  "transactions": []\n}`;
    const out = addTransaction(empty, null);
    expect(doc(out).scenario.transactions).toEqual([{ blockheight: 0, sender: "600", recipient: "999", amount: "0" }]);
  });
  it("setDescription replaces, adds and clears", () => {
    const replaced = setDescription(FIXTURE, 0, "one\ntwo");
    expect(transactionDescriptions(replaced)).toEqual(["one\ntwo", "second", ""]);
    expect(replaced).toContain("    // one\n    // two\n    {");
    const added = setDescription(FIXTURE, 2, "third");
    expect(transactionDescriptions(added)).toEqual(["first", "second", "third"]);
    expect(lineDiff(FIXTURE, added)).toEqual({ removed: [], added: ["    // third"] });
    const cleared = setDescription(FIXTURE, 1, "");
    expect(transactionDescriptions(cleared)).toEqual(["first", "", ""]);
    expect(lineDiff(FIXTURE, cleared)).toEqual({ removed: [lines[6]!], added: [] });
  });
  it("setAccount adds a label to an existing account and creates a new one", () => {
    const base = FIXTURE.replace('"version": 3,', '"version": 3,\n  "accounts": [{ "id": "600", "balance": "1" }],');
    const labelled = setAccount(base, "600", { label: "operator" });
    expect(doc(labelled).scenario.accounts).toEqual([{ id: "600", balance: "1", label: "operator" }]);
    const created = setAccount(labelled, "700", { label: "partner" });
    expect(doc(created).scenario.accounts![1]).toEqual({ id: "700", label: "partner" });
    expect(doc(setAccount(labelled, "600", { balance: null })).scenario.accounts).toEqual([{ id: "600", label: "operator" }]);
    expect(doc(removeAccount(created, "600")).scenario.accounts).toEqual([{ id: "700", label: "partner" }]);
  });
  it("setAccount creates the accounts list when there is none", () => {
    const out = setAccount(FIXTURE, "600", { label: "operator" });
    expect(doc(out).scenario.accounts).toEqual([{ id: "600", label: "operator" }]);
    expect(lineDiff(FIXTURE, out).removed).toEqual([]);
  });
  it("setContractId sets and clears", () => {
    const set = setContractId(FIXTURE, "1");
    expect(doc(set).scenario.contractId).toBe("1");
    expect(setContractId(set, null)).toBe(FIXTURE);
  });
  it("convertToV3 keeps comments and runs the same", () => {
    const v2 = `{
  // a v2 run
  "version": 2,
  "creator": "555",
  // who pays
  "accounts": [{ "id": "1001", "balance": "100_0000_0000" }],
  "transactions": [
    // activate
    { "block": 1, "sender": "1001", "amount": "5_0000_0000", "message": "hi" },
    // later
    { "block": 3, "sender": "1001", "amount": "1", "messageHex": "01" }
  ]
}`;
    const out = convertToV3(v2);
    for (const comment of ["// a v2 run", "// who pays", "// activate", "// later"]) expect(out).toContain(comment);
    const d = doc(out);
    expect(d.version).toBe(3);
    expect(d.scenario).toEqual(upgradeScenario(JSON5.parse(v2)));
    expect(d.descriptions).toEqual(["activate", "later"]);
  });
});
