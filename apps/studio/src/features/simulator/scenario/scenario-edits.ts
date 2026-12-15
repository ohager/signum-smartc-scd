import { readScenarioDoc } from "./scenario-doc";
import { messageOf } from "./message-codec";
import { appendElements, nodeAt, removeAt, replaceAt, setProperty } from "./json-text";
import { normalizeId, resolveContractId } from "./scenario-v3";
import type { ScenarioFile } from "./scenario.types";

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

