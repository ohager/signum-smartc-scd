import { createScanner, findNodeAtLocation, parseTree, type Node, type ParseError } from "jsonc-parser";

/*
 * Minimal edits on JSON-with-comments text (#50). jsonc-parser's `modify` re-formats the
 * container around an edit (a one-line transaction becomes eight lines), so the scenario
 * table edits the text itself: an edit touches the node it concerns and the separator
 * next to it, and keeps the style it finds (one line or one entry per line).
 */

export type Path = (string | number)[];

const PARSE_OPTIONS = { allowTrailingComma: true, disallowComments: false };

/** The tree, or null when the text has a syntax error (or JSON5-only syntax). */
export function parseRoot(text: string): Node | null {
  const errors: ParseError[] = [];
  const root = parseTree(text, errors, PARSE_OPTIONS);
  return errors.length || !root ? null : root;
}

/* jsonc-parser's SyntaxKind is a const enum, which verbatimModuleSyntax can't import. */
const SyntaxKind = { CommaToken: 5, LineCommentTrivia: 12, LineBreakTrivia: 14, Trivia: 15, EOF: 17 } as const;

/*
 * Comments and members (#50 review). A member owns
 * - the run of `//` lines directly above it, and
 * - a `//` comment on its own last line, after it and its comma.
 * A comment on the line where the previous member ends is that member's, never the next one's.
 */

/** End of a `//` comment on the same line after `end` (past an optional comma), or -1. */
function trailingCommentEnd(text: string, end: number): number {
  const m = /^[ \t]*,?[ \t]*\/\/[^\r\n]*/.exec(text.slice(end));
  return m ? end + m[0].length : -1;
}

/** Offsets of the run of `//` lines directly above `container.children[i]`, or null. */
export function leadingComments(text: string, container: Node, i: number): { start: number; end: number } | null {
  const members = container.children ?? [];
  const el = members[i];
  if (!el) return null;
  const prev = members[i - 1];
  // After the previous member (and its comma), or after the bracket.
  const from = prev ? prev.offset + prev.length : container.offset + 1;
  const scanner = createScanner(text.slice(from, el.offset), false);
  let run: { start: number; end: number } | null = null;
  let breaks = 0;
  let sawBreak = false;
  for (let kind: number = scanner.scan(); kind !== SyntaxKind.EOF; kind = scanner.scan()) {
    if (kind === SyntaxKind.LineCommentTrivia) {
      if (!sawBreak) continue; // still on the previous member's (or the bracket's) line: not ours
      // A blank line between comments starts a new run: only the run touching the member counts.
      if (!run || breaks > 1) run = { start: from + scanner.getTokenOffset(), end: 0 };
      run.end = from + scanner.getTokenOffset() + scanner.getTokenLength();
      breaks = 0;
    } else if (kind === SyntaxKind.LineBreakTrivia) {
      sawBreak = true;
      breaks++;
    } else if (kind !== SyntaxKind.Trivia && kind !== SyntaxKind.CommaToken) {
      run = null; // a block comment or anything else between the run and the member
    }
  }
  return run && breaks <= 1 ? run : null;
}

const lineStart = (text: string, offset: number) => text.lastIndexOf("\n", offset - 1) + 1;
/** Where the line ends, before its "\r\n" or "\n". */
function lineEnd(text: string, offset: number): number {
  const n = text.indexOf("\n", offset);
  if (n < 0) return text.length;
  return text[n - 1] === "\r" ? n - 1 : n;
}
/** Whether only indentation precedes `offset` on its line. */
const ownLine = (text: string, offset: number) => /^[ \t]*$/.test(text.slice(lineStart(text, offset), offset));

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
  if (ownLine(text, anchor.offset)) {
    // One member per line: new lines go after the anchor's own trailing comment.
    const indent = indentOf(text, anchor.offset);
    const lines = entries.map((e) => `\n${indent}${e}`);
    const trail = trailingCommentEnd(text, end);
    if (comma >= 0) {
      const at = trail >= 0 ? trail : comma + 1;
      return splice(text, at, at, lines.map((l) => `${l},`).join(""));
    }
    const at = trail >= 0 ? trail : end;
    // The anchor was last: it gets the comma, before its comment (end <= at, so `end` stays valid).
    return splice(splice(text, at, at, lines.join(",")), end, end, ",");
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

/**
 * Removes member `i` with what it owns (comments above, its trailing comment) and one
 * separator, leaving its neighbours' comments where they are.
 */
function removeMember(text: string, container: Node, i: number): string {
  const members = container.children!;
  if (members.length === 1) return splice(text, container.offset + 1, container.offset + container.length - 1, "");
  const m = members[i]!;
  const start = leadingComments(text, container, i)?.start ?? m.offset;
  const memberEnd = m.offset + m.length;
  const trail = trailingCommentEnd(text, memberEnd);
  const end = trail >= 0 ? trail : memberEnd;
  if (i < members.length - 1) {
    const next = members[i + 1]!;
    const nextStart = leadingComments(text, container, i + 1)?.start ?? next.offset;
    if (ownLine(text, start) && ownLine(text, nextStart)) return splice(text, lineStart(text, start), lineStart(text, nextStart), "");
    return splice(text, start, nextStart, "");
  }
  // The last of several: the previous member loses its comma, but keeps its comment.
  const prev = members[i - 1]!;
  const prevEnd = prev.offset + prev.length;
  const comma = commaAfter(text, prevEnd);
  if (!ownLine(text, start)) return splice(text, comma >= 0 ? comma : prevEnd, end, "");
  const ls = lineStart(text, start);
  const from = text[ls - 2] === "\r" ? ls - 2 : ls - 1; // the line break before this member's lines
  const out = splice(text, from, lineEnd(text, end), "");
  return comma >= 0 ? splice(out, comma, comma + 1, "") : out; // comma < from: still at the same offset
}

/** Removes an object property or an array element with its comments and one separator. */
export function removeAt(text: string, path: Path): string {
  const value = nodeAt(text, path);
  if (!value) return text;
  const member = memberOf(value);
  const container = member.parent!;
  return removeMember(text, container, container.children!.indexOf(member));
}

/** Inserts raw member text (as written, e.g. a copied element) after array element `after`, or at the end. */
export function insertElementText(text: string, arrPath: Path, raw: string, after: number | null): string {
  const arr = nodeAt(text, arrPath);
  if (!arr || arr.type !== "array") throw new Error(`no array at ${arrPath.join(".")}`); // i18n-ignore — programming error
  const anchor = after === null ? undefined : arr.children?.[after];
  return insertMembers(text, arr, [raw], anchor);
}
