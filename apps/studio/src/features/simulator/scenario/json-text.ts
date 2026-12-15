import { findNodeAtLocation, type Node } from "jsonc-parser";
import { parseRoot } from "./scenario-doc";

/*
 * Minimal edits on JSON-with-comments text (#50). jsonc-parser's `modify` re-formats the
 * container around an edit (a one-line transaction becomes eight lines), so the scenario
 * table edits the text itself: an edit touches the node it concerns and the separator
 * next to it, and keeps the style it finds (one line or one entry per line).
 */

export type Path = (string | number)[];

/** Compact JSON in the style scenarios are written in: `["1", "2"]`, `{ "a": 1 }`. */
export function valueText(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(valueText).join(", ")}]`;
  if (v && typeof v === "object") {
    const entries = Object.entries(v).filter(([, x]) => x !== undefined);
    return entries.length ? `{ ${entries.map(([k, x]) => `${JSON.stringify(k)}: ${valueText(x)}`).join(", ")} }` : "{}";
  }
  return JSON.stringify(v);
}

function rootOf(text: string): Node {
  const root = parseRoot(text);
  if (!root) throw new Error("unreadable scenario text"); // i18n-ignore — callers only edit texts readScenarioDoc accepted
  return root;
}

export function nodeAt(text: string, path: Path): Node | undefined {
  return findNodeAtLocation(rootOf(text), path);
}

/** The node an edit removes or inserts next to: the property for an object member, the value for an array element. */
function memberOf(value: Node): Node {
  return value.parent?.type === "property" ? value.parent : value;
}

export const splice = (text: string, start: number, end: number, insert: string) => text.slice(0, start) + insert + text.slice(end);

const isMultiLine = (text: string, container: Node) => {
  const first = container.children?.[0];
  return !!first && text.slice(container.offset, first.offset).includes("\n");
};

export function indentOf(text: string, offset: number): string {
  const lineStart = text.lastIndexOf("\n", offset - 1) + 1;
  return /^[ \t]*/.exec(text.slice(lineStart))![0];
}

/** Offset of a comma right after `end` (spaces only in between), or -1. */
function commaAfter(text: string, end: number): number {
  const m = /^[ \t]*,/.exec(text.slice(end));
  return m ? end + m[0].length - 1 : -1;
}

export function replaceAt(text: string, path: Path, value: unknown): string {
  const node = nodeAt(text, path);
  if (!node) throw new Error(`no node at ${path.join(".")}`); // i18n-ignore — programming error
  return splice(text, node.offset, node.offset + node.length, valueText(value));
}

/** Inserts `entries` (member texts) after `after` (default: the last member) of a container. */
function insertMembers(text: string, container: Node, entries: string[], after?: Node): string {
  const members = container.children ?? [];
  if (members.length === 0) {
    const open = container.offset + 1;
    const close = container.offset + container.length - 1;
    return splice(text, open, close, container.type === "array" ? entries.join(", ") : ` ${entries.join(", ")} `);
  }
  const anchor = after ?? members[members.length - 1]!;
  const end = anchor.offset + anchor.length;
  const comma = commaAfter(text, end);
  if (isMultiLine(text, container)) {
    const indent = indentOf(text, anchor.offset);
    const lines = entries.map((e) => `\n${indent}${e}`);
    return comma >= 0 ? splice(text, comma + 1, comma + 1, lines.map((l) => `${l},`).join("")) : splice(text, end, end, `,${lines.join(",")}`);
  }
  return comma >= 0
    ? splice(text, comma + 1, comma + 1, entries.map((e) => ` ${e},`).join(""))
    : splice(text, end, end, entries.map((e) => `, ${e}`).join(""));
}

/** Replaces the value at `objPath.key`, or inserts the property (after `afterKey`, default last). */
export function setProperty(text: string, objPath: Path, key: string, value: unknown, afterKey?: string): string {
  if (nodeAt(text, [...objPath, key])) return replaceAt(text, [...objPath, key], value);
  const obj = objPath.length ? nodeAt(text, objPath) : rootOf(text);
  if (!obj || obj.type !== "object") throw new Error(`no object at ${objPath.join(".")}`); // i18n-ignore — programming error
  const after = afterKey !== undefined ? nodeAt(text, [...objPath, afterKey])?.parent : undefined;
  return insertMembers(text, obj, [`${JSON.stringify(key)}: ${valueText(value)}`], after);
}

export function appendElements(text: string, arrPath: Path, values: unknown[]): string {
  if (values.length === 0) return text;
  const arr = nodeAt(text, arrPath);
  if (!arr || arr.type !== "array") throw new Error(`no array at ${arrPath.join(".")}`); // i18n-ignore — programming error
  return insertMembers(text, arr, values.map(valueText));
}

/** Removes an object property or an array element together with one separator. */
export function removeAt(text: string, path: Path): string {
  const value = nodeAt(text, path);
  if (!value) return text;
  const member = memberOf(value);
  const container = member.parent!;
  const siblings = container.children!;
  const i = siblings.indexOf(member);
  if (siblings.length === 1) return splice(text, container.offset + 1, container.offset + container.length - 1, "");
  if (i > 0) {
    const prev = siblings[i - 1]!;
    return splice(text, prev.offset + prev.length, member.offset + member.length, "");
  }
  return splice(text, member.offset, siblings[1]!.offset, "");
}

/** Inserts raw member text (as written, e.g. a copied element) after array element `after`, or at the end. */
export function insertElementText(text: string, arrPath: Path, raw: string, after: number | null): string {
  const arr = nodeAt(text, arrPath);
  if (!arr || arr.type !== "array") throw new Error(`no array at ${arrPath.join(".")}`); // i18n-ignore — programming error
  const anchor = after === null ? undefined : arr.children?.[after];
  return insertMembers(text, arr, [raw], anchor);
}
