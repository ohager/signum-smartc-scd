import { describe, expect, it } from "bun:test";
import { parseBlock, parseCellInput, parseId, parseSigna } from "./parsers";

describe("scenario table parsers (#50)", () => {
  it("parseBlock accepts whole numbers from 1", () => {
    expect(parseBlock("3")).toEqual({ ok: true, value: "3" });
    expect(parseBlock("0").ok).toBe(false);
    expect(parseBlock("1.5").ok).toBe(false);
  });
  it("parseId strips separators and rejects text", () => {
    expect(parseId(" 1_000 ")).toEqual({ ok: true, value: "1000" });
    expect(parseId("alice").ok).toBe(false);
  });
  it("parseSigna words codec errors", () => {
    expect(parseSigna("6")).toEqual({ ok: true, value: "6_0000_0000" });
    const r = parseSigna("1.123456789");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("At most 8 decimal places");
  });
  it("parseCellInput keeps an empty input empty", () => {
    expect(parseCellInput("hex")("")).toEqual({ ok: true, value: "" });
    expect(parseCellInput("hex")("0xff")).toEqual({ ok: true, value: "255" });
  });
});
