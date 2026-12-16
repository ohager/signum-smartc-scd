import { describe, expect, it } from "bun:test";
import { doc, lineDiff } from "./scenario-edits.fixture";
import { transactionDescriptions } from "./scenario-doc";
import { addTransaction, deleteTransaction, duplicateTransaction, removeAccount, setDescription, setMessageCell } from "./scenario-edits";

/* Trailing same-line comments belong to the member before them (#50 review). */
const TRAIL = `{
  "version": 3,
  "transactions": [
    { "blockheight": 0, "sender": "1", "recipient": "1", "amount": "1" }, // inline A
    { "blockheight": 1, "sender": "2", "recipient": "1", "amount": "2" }, // inline B
    { "blockheight": 2, "sender": "3", "recipient": "1", "amount": "3" } // inline C
  ]
}`;
const L = TRAIL.split("\n");

const CELLS = `{
  "version": 3,
  "transactions": [
    {
      "blockheight": 0,
      "sender": "1",
      "recipient": "1",
      "amount": "0", // nothing
      "messageArr": ["1", // method
        "2" // arg
      ]
    }
  ]
}`;

describe("trailing comments stay with their member (#50 review)", () => {
  it("a trailing comment is not the next row's description", () => {
    expect(transactionDescriptions(TRAIL)).toEqual(["", "", ""]);
  });
  it("deleting a middle row takes its own trailing comment only", () => {
    expect(lineDiff(TRAIL, deleteTransaction(TRAIL, 1))).toEqual({ removed: [L[4]!], added: [] });
  });
  it("deleting the first row takes its own trailing comment only", () => {
    expect(lineDiff(TRAIL, deleteTransaction(TRAIL, 0))).toEqual({ removed: [L[3]!], added: [] });
  });
  it("deleting the last row keeps the previous row's comment", () => {
    const out = deleteTransaction(TRAIL, 2);
    expect(doc(out).scenario.transactions).toHaveLength(2);
    expect(lineDiff(TRAIL, out)).toEqual({ removed: [L[4]!, L[5]!], added: [L[4]!.replace("}, // inline B", "} // inline B")] });
  });
  it("duplicating a row puts the copy after its trailing comment", () => {
    const out = duplicateTransaction(TRAIL, 1);
    expect(lineDiff(TRAIL, out)).toEqual({ removed: [], added: ['    { "blockheight": 1, "sender": "2", "recipient": "1", "amount": "2" },'] });
  });
  it("adding after the last row keeps its trailing comment on it", () => {
    const out = addTransaction(TRAIL, 2);
    expect(doc(out).scenario.transactions).toHaveLength(4);
    expect(lineDiff(TRAIL, out).removed).toEqual([L[5]!]);
    expect(out).toContain('"amount": "3" }, // inline C\n    {');
  });
  it("a description goes above the row, not over the previous row's comment", () => {
    expect(lineDiff(TRAIL, setDescription(TRAIL, 1, "x"))).toEqual({ removed: [], added: ["    // x"] });
  });
  it("clearing the last cell takes its own comment, not the previous cell's", () => {
    const out = setMessageCell(CELLS, 0, 1, "");
    expect(doc(out).scenario.transactions[0]!.messageArr).toEqual(["1"]);
    expect(out).toContain("// method");
    expect(out).toContain("// nothing");
    expect(out).not.toContain("// arg");
  });
  it("appending a cell keeps the last cell's comment on it", () => {
    const out = setMessageCell(CELLS, 0, 2, "3");
    expect(doc(out).scenario.transactions[0]!.messageArr).toEqual(["1", "2", "3"]);
    expect(out).toContain('"2", // arg\n');
  });
});

describe("removing the first member keeps the next one's comments (#50 review)", () => {
  it("removeAccount of the first account keeps the second's comment", () => {
    const text = `{
  "version": 3,
  "accounts": [
    // alice
    { "id": "700", "label": "a" },
    // bob
    { "id": "701", "label": "b" }
  ],
  "transactions": []
}`;
    const out = removeAccount(text, "700");
    expect(doc(out).scenario.accounts).toEqual([{ id: "701", label: "b" }]);
    expect(out).toContain('    // bob\n    { "id": "701"');
    expect(out).not.toContain("alice");
  });
});
