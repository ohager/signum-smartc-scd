import { describe, expect, it } from "bun:test";
import { utils } from "smartc-signum-simulator";
import { formatCell, hexToLongs, messageOf, nqtToSigna, parseCell, signaToNqt, textToLongs } from "./message-codec";

const tx = { blockheight: 0, sender: "1", recipient: "2", amount: "0" };

describe("message-codec (#50)", () => {
  it("messageOf follows the simulator's precedence", () => {
    expect(messageOf({ ...tx, messageText: "hi", messageArr: ["5"] }).kind).toBe("text");
    expect(messageOf({ ...tx, messageText: "hi", messageArr: ["5"], messageHex: "01" }).kind).toBe("hex");
    expect(messageOf({ ...tx, messageArr: ["5", -1] })).toEqual({ kind: "arr", longs: ["5", "-1"] });
    expect(messageOf(tx)).toEqual({ kind: "none", longs: [] });
  });
  it("hexToLongs pads and decodes little-endian", () => {
    expect(hexToLongs("0100000000000000ff")).toEqual(["1", "255"]);
  });
  it("textToLongs matches the simulator", () => {
    const longs = textToLongs("hello world!");
    const hex = utils.messagearray2hexstring(longs.map((l) => BigInt.asUintN(64, BigInt(l))));
    const expected = utils.string2hexstring("hello world!");
    expect(hex).toBe(expected.padEnd(Math.ceil(expected.length / 16) * 16, "0"));
  });
  it("formatCell", () => {
    expect(formatCell("-1", "hex")).toBe("0xffffffffffffffff");
    expect(formatCell("1819043176", "text")).toBe("hell");
    expect(formatCell("42", "dec")).toBe("42");
  });
  it("parseCell", () => {
    expect(parseCell("0xff", "hex")).toEqual({ ok: true, value: "255" });
    expect(parseCell("-5", "dec")).toEqual({ ok: true, value: "-5" });
    expect(parseCell("abc", "text")).toEqual({ ok: true, value: "6513249" });
    expect(parseCell("123456789", "text")).toEqual({ ok: false, error: "tooLong" });
    expect(parseCell("9223372036854775808", "dec")).toEqual({ ok: false, error: "outOfRange" });
    expect(parseCell("0xffffffffffffffff", "hex")).toEqual({ ok: true, value: "-1" });
  });
  it("signaToNqt", () => {
    expect(signaToNqt("6")).toEqual({ ok: true, value: "6_0000_0000" });
    expect(signaToNqt("0.25")).toEqual({ ok: true, value: "2500_0000" });
    expect(signaToNqt("0")).toEqual({ ok: true, value: "0" });
    expect(signaToNqt("1.123456789")).toEqual({ ok: false, error: "tooManyDecimals" });
    expect(signaToNqt("-1").ok).toBe(false);
  });
  it("nqtToSigna", () => {
    expect(nqtToSigna("2_2500_0000")).toBe("2.25");
    expect(nqtToSigna(500000000)).toBe("5");
  });
});
