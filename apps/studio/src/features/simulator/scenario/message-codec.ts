import { utils } from "smartc-signum-simulator";
import { formatValue, type FormatContext } from "@/features/inspector/model/decode";
import { encodeValue, type EncodeError } from "@/features/inspector/model/encode";
import type { ValueFormat } from "@/features/inspector/model/formats";
import type { Num, ScenarioTx } from "./scenario.types";
import { normalizeId } from "./scenario-v3";

/*
 * Values as the scenario table shows and writes them (#50). Message bytes go through the
 * simulator's own helpers, so what the table shows is what the contract reads.
 */

export type MessageKind = "none" | "arr" | "text" | "hex";
/** `longs` are signed decimals of the message the contract reads. */
export interface MessageView {
  kind: MessageKind;
  longs: string[];
  text?: string;
}

const toSigned = (n: bigint): string => BigInt.asIntN(64, n).toString();
const signedOf = (n: Num): string => toSigned(BigInt(typeof n === "number" ? n : n.replace(/_/g, "").replace(/n$/, "")));

export function hexToLongs(hex: string): string[] {
  if (hex === "") return [];
  return (utils.hexstring2messagearray(hex) as bigint[]).map(toSigned);
}

export function textToLongs(text: string): string[] {
  return hexToLongs(utils.string2hexstring(text));
}

/* The simulator applies messageArr, then messageText, then messageHex: the last one present wins. */
export function messageOf(tx: ScenarioTx): MessageView {
  if (tx.messageHex) return { kind: "hex", longs: hexToLongs(tx.messageHex) };
  if (tx.messageText) return { kind: "text", longs: textToLongs(tx.messageText), text: tx.messageText };
  if (tx.messageArr) return { kind: "arr", longs: tx.messageArr.map(signedOf) };
  return { kind: "none", longs: [] };
}

export type CellFormat = "dec" | "hex" | "text";
const FORMAT: Record<CellFormat, ValueFormat> = { dec: "long", hex: "hex", text: "string" };
const CTX: FormatContext = { prefix: "S", enums: {} };

export function formatCell(value: string, format: CellFormat): string {
  return formatValue(BigInt.asUintN(64, BigInt(value)), FORMAT[format], CTX);
}

export type ParseResult = { ok: true; value: string } | { ok: false; error: EncodeError };

export function parseCell(input: string, format: CellFormat): ParseResult {
  const r = encodeValue(input, FORMAT[format], CTX);
  return r.ok ? { ok: true, value: toSigned(r.raw) } : r;
}

/** NQT as the examples write it: groups of 4 digits from the right ("6_0000_0000"). */
export function groupNqt(nqt: bigint): string {
  const digits = nqt.toString();
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= 4) groups.unshift(digits.slice(Math.max(0, end - 4), end));
  return groups.join("_");
}

export function nqtToSigna(nqt: Num): string {
  return formatValue(BigInt(normalizeId(nqt)), "fixed", CTX);
}

export function signaToNqt(input: string): ParseResult {
  const r = encodeValue(input, "fixed", CTX);
  if (!r.ok) return r;
  const signed = BigInt.asIntN(64, r.raw);
  return signed < 0n ? { ok: false, error: "outOfRange" } : { ok: true, value: groupNqt(signed) };
}
