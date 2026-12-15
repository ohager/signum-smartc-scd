import { describe, expect, it } from "bun:test";
import { commentRangeAbove, readScenarioDoc, transactionDescriptions } from "./scenario-doc";

const V3 = `{
  // top comment
  "version": 3,
  // about accounts
  "accounts": [{ "id": "1001", "balance": "1" }],
  "transactions": [
    // Alice tips
    // twice
    { "blockheight": 0, "sender": "1001", "recipient": "1", "amount": "5" },
    { "blockheight": 1, "sender": "1001", "recipient": "1", "amount": "6" },
    /* block */
    { "blockheight": 2, "sender": "1001", "recipient": "1", "amount": "7" }
  ]
}`;

describe("readScenarioDoc (#50)", () => {
  it("readScenarioDoc reads v3 with descriptions", () => {
    const r = readScenarioDoc(V3);
    if (!r.ok) throw new Error(r.message);
    expect(r.version).toBe(3);
    expect(r.descriptions).toEqual(["Alice tips\ntwice", "", ""]);
    expect(r.contractId).toBe("1");
  });
  it("readScenarioDoc ignores block comments and comments elsewhere", () => {
    expect(transactionDescriptions(V3)[2]).toBe("");
    const above = `{ "version": 3,\n  // c\n  "transactions": [ { "blockheight": 0, "sender": "1", "recipient": "1", "amount": "1" } ] }`;
    expect(transactionDescriptions(above)).toEqual([""]);
  });
  it("readScenarioDoc upgrades v2", () => {
    const r = readScenarioDoc(`{ "version": 2, "creator": "555", "accounts": [], "transactions": [{ "block": 1, "sender": "1", "amount": "1" }] }`);
    if (!r.ok) throw new Error(r.message);
    expect(r.version).toBe(2);
    expect(r.scenario.transactions[0]!.blockheight).toBe(0);
  });
  it("readScenarioDoc refuses JSON5-only syntax", () => {
    const r = readScenarioDoc(`{version:3, transactions:[]}`);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe("syntax");
  });
  it("readScenarioDoc reports the first validation error", () => {
    const r = readScenarioDoc(`{ "version": 3, "transactions": [{ "blockheight": 0, "sender": "1", "amount": "1" }] }`);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason).toBe("invalid");
      expect(r.message.length).toBeGreaterThan(0);
    }
  });
  it("commentRangeAbove returns exactly the comment lines", () => {
    const range = commentRangeAbove(V3, 0)!;
    expect(V3.slice(range.start, range.end)).toBe("// Alice tips\n    // twice");
    expect(commentRangeAbove(V3, 1)).toBeNull();
  });
});
