import { createScanner, getNodeValue, parseTree, printParseErrorCode, type Node, type ParseError } from "jsonc-parser";
import type { ScenarioFile } from "./scenario.types";
import { validateScenario } from "./scenario-io";
import { resolveContractId } from "./scenario-v3";
import { t } from "@/i18n/runtime";

/*
 * The table's reading of a scenario file (#50). It reads with jsonc-parser, the library
 * its edits write with, so a file the table shows is a file it can edit node by node.
 * JSON5-only syntax (unquoted keys, single quotes) stays in the JSON view.
 */

export type DocRead =
  | { ok: true; version: 2 | 3; scenario: ScenarioFile; descriptions: string[]; contractId: string | null }
  | { ok: false; reason: "syntax" | "invalid"; message: string };

/* jsonc-parser's SyntaxKind is a const enum, which verbatimModuleSyntax can't import. */
const SyntaxKind = { CommaToken: 5, LineCommentTrivia: 12, LineBreakTrivia: 14, Trivia: 15, EOF: 17 } as const;

const PARSE_OPTIONS = { allowTrailingComma: true, disallowComments: false };

export function parseRoot(text: string): Node | null {
  const errors: ParseError[] = [];
  const root = parseTree(text, errors, PARSE_OPTIONS);
  return errors.length || !root ? null : root;
}

function transactionsNode(root: Node): Node | null {
  const prop = root.children?.find((p) => p.type === "property" && p.children?.[0]?.value === "transactions");
  const arr = prop?.children?.[1];
  return arr?.type === "array" ? arr : null;
}

/** Offsets of the run of `//` lines directly above `transactions[i]`, or null. */
export function commentRangeAbove(text: string, i: number): { start: number; end: number } | null {
  const root = parseRoot(text);
  const arr = root && transactionsNode(root);
  const el = arr?.children?.[i];
  if (!arr || !el) return null;
  const prev = arr.children![i - 1];
  // After the previous element (and its comma), or after the `[`.
  const from = prev ? prev.offset + prev.length : arr.offset + 1;
  const scanner = createScanner(text.slice(from, el.offset), false);
  let run: { start: number; end: number } | null = null;
  let lineBreaksSinceComment = 0;
  for (let kind: number = scanner.scan(); kind !== SyntaxKind.EOF; kind = scanner.scan()) {
    if (kind === SyntaxKind.LineCommentTrivia) {
      // A blank line between comments starts a new run: only the run touching the element counts.
      if (!run || lineBreaksSinceComment > 1) run = { start: from + scanner.getTokenOffset(), end: 0 };
      run.end = from + scanner.getTokenOffset() + scanner.getTokenLength();
      lineBreaksSinceComment = 0;
    } else if (kind === SyntaxKind.LineBreakTrivia) {
      lineBreaksSinceComment++;
    } else if (kind === SyntaxKind.Trivia || kind === SyntaxKind.CommaToken) {
      // whitespace, the separating comma: neither breaks the run
    } else {
      run = null; // a block comment or anything else between the run and the element
    }
  }
  return run && lineBreaksSinceComment <= 1 ? run : null;
}

function descriptionAt(text: string, i: number): string {
  const range = commentRangeAbove(text, i);
  if (!range) return "";
  return text
    .slice(range.start, range.end)
    .split("\n")
    .map((line) => line.trim().replace(/^\/\/ ?/, ""))
    .join("\n");
}

/** One description per transaction, "" where there is none. */
export function transactionDescriptions(text: string): string[] {
  const root = parseRoot(text);
  const count = (root && transactionsNode(root)?.children?.length) ?? 0;
  return Array.from({ length: count }, (_, i) => descriptionAt(text, i));
}

export function readScenarioDoc(text: string): DocRead {
  const errors: ParseError[] = [];
  const root = parseTree(text, errors, PARSE_OPTIONS);
  if (errors.length || !root) {
    const code = errors[0] ? printParseErrorCode(errors[0].error) : "";
    return { ok: false, reason: "syntax", message: t("simulator.scenario.table.syntax", { error: code }) };
  }
  const value = getNodeValue(root);
  const r = validateScenario(value);
  if (!r.valid) return { ok: false, reason: "invalid", message: r.errors[0]! };
  return {
    ok: true,
    version: value.version === 2 ? 2 : 3,
    scenario: r.scenario,
    descriptions: transactionDescriptions(text),
    contractId: resolveContractId(r.scenario),
  };
}
