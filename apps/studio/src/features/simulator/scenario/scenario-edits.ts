import { getNodeValue } from "jsonc-parser";
import { commentRangeAbove, parseRoot, readScenarioDoc } from "./scenario-doc";
import { messageOf } from "./message-codec";
import { appendElements, indentOf, insertElementText, nodeAt, removeAt, replaceAt, setProperty, splice, valueText } from "./json-text";
import { DEFAULT_CONTRACT_ID, normalizeId, resolveContractId, upgradeScenario } from "./scenario-v3";
import type { ScenarioFile, ScenarioFileV2 } from "./scenario.types";

/*
 * Every change the scenario table makes (#50): text in, text out, touching only the node
 * concerned so the user's comments, spacing and number spellings stay. v3 texts only;
 * a v2 file is converted first (convertToV3).
 */

const tx = (i: number) => ["transactions", i];

function scenarioOf(text: string): ScenarioFile {
  const r = readScenarioDoc(text);
  if (!r.ok) throw new Error(r.message);
  return r.scenario;
}

export function setBlock(text: string, i: number, block: number): string {
  return setProperty(text, tx(i), "blockheight", block - 1);
}

export function setSender(text: string, i: number, id: string): string {
  return setProperty(text, tx(i), "sender", id);
}

export function setAmount(text: string, i: number, nqt: string): string {
  return setProperty(text, tx(i), "amount", nqt);
}

/*
 * A recipient other than the contract is legal, but without contractId the file would
 * no longer say which account the contract is: the id it had before goes in with the edit.
 */
export function setRecipient(text: string, i: number, id: string): string {
  const before = scenarioOf(text);
  const next = setProperty(text, tx(i), "recipient", id);
  if (before.contractId !== undefined) return next;
  const contractId = resolveContractId(before);
  const recipients = new Set(before.transactions.map((t, k) => (k === i ? normalizeId(id) : normalizeId(t.recipient))));
  if (contractId === null || recipients.size <= 1) return next;
  return setProperty(next, [], "contractId", contractId, "version");
}

/** Turns a text or hex message into messageArr with the same longs (the fields the simulator prefers go). */
function asArray(text: string, i: number): string {
  const t = scenarioOf(text).transactions[i]!;
  const view = messageOf(t);
  if (view.kind === "arr" && t.messageText === undefined && t.messageHex === undefined) return text;
  let out = text;
  if (t.messageHex !== undefined) out = removeAt(out, [...tx(i), "messageHex"]);
  if (t.messageText !== undefined) out = removeAt(out, [...tx(i), "messageText"]);
  return setProperty(out, tx(i), "messageArr", view.longs);
}

export function messageToLongs(text: string, i: number): string {
  return asArray(text, i);
}

export function setMessageCell(text: string, i: number, cell: number, value: string): string {
  const out = asArray(text, i);
  const path = [...tx(i), "messageArr"];
  const length = nodeAt(out, path)?.children?.length ?? 0;
  if (value === "") {
    if (cell === length - 1) return removeAt(out, [...path, cell]);
    return cell < length ? replaceAt(out, [...path, cell], "0") : out;
  }
  if (cell < length) return replaceAt(out, [...path, cell], value);
  return appendElements(out, path, [...Array<string>(cell - length).fill("0"), value]);
}

export function setMessageText(text: string, i: number, value: string): string {
  return setProperty(text, tx(i), "messageText", value);
}

export function addMessage(text: string, i: number): string {
  return setProperty(text, tx(i), "messageArr", []);
}

export function removePage(text: string, i: number, page: number): string {
  const path = [...tx(i), "messageArr"];
  const length = nodeAt(text, path)?.children?.length ?? 0;
  let out = text;
  for (let cell = Math.min(length, page * 4 + 4) - 1; cell >= page * 4; cell--) out = removeAt(out, [...path, cell]);
  return out;
}


/* ---- rows ---- */

function txNode(text: string, i: number) {
  const node = nodeAt(text, tx(i));
  if (!node) throw new Error(`no transaction ${i}`); // i18n-ignore — programming error
  return node;
}

/** Start of the line `offset` is on, so a removal takes the indentation with it. */
const lineStart = (text: string, offset: number) => text.lastIndexOf("\n", offset - 1) + 1;

export function addTransaction(text: string, after: number | null): string {
  const s = scenarioOf(text);
  const from = after === null ? undefined : s.transactions[after];
  const fresh = {
    blockheight: from?.blockheight ?? 0,
    sender: from?.sender ?? s.creator ?? "555",
    recipient: from?.recipient ?? resolveContractId(s) ?? DEFAULT_CONTRACT_ID,
    amount: "0",
  };
  return insertElementText(text, ["transactions"], valueText(fresh), after);
}

/** The copy is the element's own text, so its number spellings stay; its description does not come along. */
export function duplicateTransaction(text: string, i: number): string {
  const node = txNode(text, i);
  return insertElementText(text, ["transactions"], text.slice(node.offset, node.offset + node.length), i);
}

/** Removes the transaction with its description and one separator. */
export function deleteTransaction(text: string, i: number): string {
  const node = txNode(text, i);
  const siblings = node.parent!.children!;
  const end = node.offset + node.length;
  if (i > 0) {
    // From the end of the previous element: its comma, this description, this element.
    const prev = siblings[i - 1]!;
    return splice(text, prev.offset + prev.length, end, "");
  }
  const own = commentRangeAbove(text, i);
  const start = own ? own.start : node.offset;
  if (siblings.length === 1) {
    const arr = node.parent!;
    return splice(text, arr.offset + 1, arr.offset + arr.length - 1, "");
  }
  // First of several: up to the next element's description (or the element), which stays.
  const nextComments = commentRangeAbove(text, 1);
  return splice(text, start, nextComments ? nextComments.start : siblings[1]!.offset, "");
}

export function setDescription(text: string, i: number, description: string): string {
  const node = txNode(text, i);
  const range = commentRangeAbove(text, i);
  const indent = indentOf(text, node.offset);
  if (description.trim() === "") {
    if (!range) return text;
    // The comment lines, their indentation and the line break after them.
    const from = lineStart(text, range.start);
    const to = text.indexOf("\n", range.end);
    return splice(text, from, to < 0 ? range.end : to + 1, "");
  }
  const comment = description
    .split("\n")
    .map((l) => `// ${l}`.trimEnd())
    .join(`\n${indent}`);
  if (range) return splice(text, range.start, range.end, comment);
  return splice(text, node.offset, node.offset, `${comment}\n${indent}`);
}

/* ---- accounts and contract id ---- */

type AccountPatch = { label?: string | null; balance?: string | null };

function accountIndex(s: ScenarioFile, id: string): number {
  return (s.accounts ?? []).findIndex((a) => normalizeId(a.id) === normalizeId(id));
}

export function setAccount(text: string, id: string, patch: AccountPatch): string {
  const s = scenarioOf(text);
  const at = accountIndex(s, id);
  if (at < 0) {
    const entry = { id, ...(patch.label != null ? { label: patch.label } : {}), ...(patch.balance != null ? { balance: patch.balance } : {}) };
    if (s.accounts !== undefined) return appendElements(text, ["accounts"], [entry]);
    const after = s.creator !== undefined ? "creator" : "version";
    return setProperty(text, [], "accounts", [entry], after);
  }
  let out = text;
  for (const key of ["label", "balance"] as const) {
    const value = patch[key];
    if (value === undefined) continue;
    out = value === null ? removeAt(out, ["accounts", at, key]) : setProperty(out, ["accounts", at], key, value);
  }
  return out;
}

export function removeAccount(text: string, id: string): string {
  const at = accountIndex(scenarioOf(text), id);
  return at < 0 ? text : removeAt(text, ["accounts", at]);
}

export function setContractId(text: string, id: string | null): string {
  return id === null ? removeAt(text, ["contractId"]) : setProperty(text, [], "contractId", id, "version");
}

/* ---- v2 ---- */

/*
 * Each transaction is replaced by its upgraded form, one node at a time, so comments
 * between them and around the top-level keys stay. creator and accounts mean the same in v3.
 */
export function convertToV3(text: string): string {
  const root = parseRoot(text);
  if (!root) throw new Error("unreadable scenario text"); // i18n-ignore — the table only offers this for files it read
  const v3 = upgradeScenario(getNodeValue(root) as ScenarioFileV2);
  let out = text;
  v3.transactions.forEach((t, i) => (out = replaceAt(out, tx(i), t)));
  return replaceAt(out, ["version"], 3);
}
