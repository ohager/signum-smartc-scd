import { readScenarioDoc } from "./scenario-doc";

/* Shared by the scenario-edits tests (#50). */

export const FIXTURE = `{
  // Tip jar run
  "version": 3,
  "transactions": [
    // first
    { "blockheight": 0, "sender": "600", "recipient": "1", "amount": "6_0000_0000", "messageArr": ["1", "600"] },
    // second
    { "blockheight": 1, "sender": "601", "recipient": "1", "amount": "1_0000_0000", "messageText": "hello" },
    { "blockheight": 2, "sender": "601", "recipient": "1", "amount": "0", "messageHex": "0200000000000000" }
  ]
}`;

/** Lines removed from and added to `before`, as multisets: everything else is untouched. */
export function lineDiff(before: string, after: string): { removed: string[]; added: string[] } {
  const count = (lines: string[]) => lines.reduce((m, l) => m.set(l, (m.get(l) ?? 0) + 1), new Map<string, number>());
  const b = count(before.split("\n"));
  const a = count(after.split("\n"));
  const minus = (x: Map<string, number>, y: Map<string, number>) =>
    [...x].flatMap(([l, n]) => Array(Math.max(0, n - (y.get(l) ?? 0))).fill(l) as string[]);
  return { removed: minus(b, a), added: minus(a, b) };
}

export function doc(text: string) {
  const r = readScenarioDoc(text);
  if (!r.ok) throw new Error(`${r.reason}: ${r.message}\n${text}`);
  return r;
}
