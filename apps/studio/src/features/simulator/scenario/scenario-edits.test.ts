import { describe, expect, it } from "bun:test";
import { doc, FIXTURE, lineDiff } from "./scenario-edits.fixture";
import { textToLongs } from "./message-codec";
import {
  addMessage,
  messageToLongs,
  removePage,
  setAmount,
  setBlock,
  setMessageCell,
  setMessageText,
  setRecipient,
  setSender,
} from "./scenario-edits";

const line = (n: number) => FIXTURE.split("\n")[n]!;

describe("scenario-edits: transaction fields (#50)", () => {
  it("setBlock writes blockheight block-1", () => {
    const out = setBlock(FIXTURE, 1, 5);
    expect(doc(out).scenario.transactions[1]!.blockheight).toBe(4);
    expect(lineDiff(FIXTURE, out)).toEqual({ removed: [line(7)], added: [line(7).replace('"blockheight": 1', '"blockheight": 4')] });
  });
  it("setAmount keeps the other transaction's amount spelling", () => {
    const out = setAmount(FIXTURE, 0, "7_0000_0000");
    expect(doc(out).scenario.transactions[0]!.amount).toBe("7_0000_0000");
    expect(lineDiff(FIXTURE, out).removed).toEqual([line(5)]);
    expect(out).toContain('"amount": "1_0000_0000"');
  });
  it("setSender changes only the sender", () => {
    const out = setSender(FIXTURE, 2, "700");
    expect(lineDiff(FIXTURE, out)).toEqual({ removed: [line(8)], added: [line(8).replace('"sender": "601"', '"sender": "700"')] });
  });
  it("setMessageCell replaces an existing cell in place", () => {
    const out = setMessageCell(FIXTURE, 0, 1, "-7");
    expect(lineDiff(FIXTURE, out)).toEqual({ removed: [line(5)], added: [line(5).replace('["1", "600"]', '["1", "-7"]')] });
  });
  it("setMessageCell fills a gap with 0", () => {
    const out = setMessageCell(FIXTURE, 0, 5, "7");
    expect(doc(out).scenario.transactions[0]!.messageArr).toEqual(["1", "600", "0", "0", "0", "7"]);
    expect(lineDiff(FIXTURE, out).removed).toEqual([line(5)]);
  });
  it("clearing the last cell pops it", () => {
    expect(doc(setMessageCell(FIXTURE, 0, 1, "")).scenario.transactions[0]!.messageArr).toEqual(["1"]);
  });
  it("clearing a middle cell writes 0", () => {
    expect(doc(setMessageCell(FIXTURE, 0, 0, "")).scenario.transactions[0]!.messageArr).toEqual(["0", "600"]);
  });
  it("setMessageCell on a text message leaves only messageArr", () => {
    const out = setMessageCell(FIXTURE, 1, 0, "9");
    const tx = doc(out).scenario.transactions[1]!;
    expect(tx.messageText).toBeUndefined();
    expect(tx.messageArr).toEqual(["9", ...textToLongs("hello").slice(1)]);
    expect(lineDiff(FIXTURE, out).removed).toEqual([line(7)]);
  });
  it("setMessageCell on a hex message keeps the other cells' values", () => {
    const hex = `{ "version": 3, "transactions": [{ "blockheight": 0, "sender": "1", "recipient": "1", "amount": "0", "messageHex": "02000000000000000300000000000000" }] }`;
    const tx = doc(setMessageCell(hex, 0, 0, "5")).scenario.transactions[0]!;
    expect(tx.messageHex).toBeUndefined();
    expect(tx.messageArr).toEqual(["5", "3"]);
  });
  it("setMessageText replaces the text", () => {
    expect(doc(setMessageText(FIXTURE, 1, "bye")).scenario.transactions[1]!.messageText).toBe("bye");
  });
  it("messageToLongs converts text to the same longs", () => {
    const tx = doc(messageToLongs(FIXTURE, 1)).scenario.transactions[1]!;
    expect(tx.messageText).toBeUndefined();
    expect(tx.messageArr).toEqual(textToLongs("hello"));
  });
  it("addMessage starts an empty messageArr on the same line", () => {
    const plain = FIXTURE.replace(', "messageHex": "0200000000000000"', "");
    const out = addMessage(plain, 2);
    expect(doc(out).scenario.transactions[2]!.messageArr).toEqual([]);
    expect(out.split("\n").length).toBe(plain.split("\n").length);
  });
  it("removePage deletes four elements", () => {
    const long = setMessageCell(FIXTURE, 0, 5, "7");
    expect(doc(removePage(long, 0, 0)).scenario.transactions[0]!.messageArr).toEqual(["0", "7"]);
    expect(doc(removePage(long, 0, 1)).scenario.transactions[0]!.messageArr).toEqual(["1", "600", "0", "0"]);
  });
  it("setRecipient to another account writes contractId", () => {
    const out = setRecipient(FIXTURE, 1, "700");
    const d = doc(out);
    expect(d.scenario.contractId).toBe("1");
    expect(d.scenario.transactions[1]!.recipient).toBe("700");
    expect(lineDiff(FIXTURE, out).removed).toEqual([line(7)]);
  });
  it("setRecipient keeps an existing contractId", () => {
    const withId = FIXTURE.replace('"version": 3,', '"version": 3,\n  "contractId": "5",');
    const out = setRecipient(withId, 1, "700");
    expect(doc(out).scenario.contractId).toBe("5");
  });
});
