import type { TestRow } from "../test-run-model";

/*
 * The test a test editor should select when opened from the suite page's failure
 * list (#47), found in the rows it shows; null once it is not (or no longer) there.
 */
export function focusTarget(rows: TestRow[], focusTest: string | undefined): { id: string; line?: number } | null {
  if (!focusTest) return null;
  const row = rows.find((r) => r.id === focusTest);
  if (!row) return null;
  return row.line !== undefined ? { id: row.id, line: row.line } : { id: row.id };
}
