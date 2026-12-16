import { t } from "@/i18n/runtime";
import type { ScenarioFile } from "../scenario.types";
import { normalizeId } from "../scenario-v3";

/** Account names for the table: `accounts[].label`, else "creator" / "contract" for those two. */
export function accountLabels(s: ScenarioFile, contractId: string | null): Map<string, string> {
  const labels = new Map<string, string>();
  labels.set(normalizeId(s.creator ?? "555"), t("simulator.scenario.table.creator"));
  if (contractId !== null) labels.set(contractId, t("simulator.scenario.table.contract"));
  for (const a of s.accounts ?? []) if (a.label) labels.set(normalizeId(a.id), a.label);
  return labels;
}

/** Normalised so "1_000" and "1000" find the same name. */
export function labelOf(labels: Map<string, string>, id: string | number): string | undefined {
  try {
    return labels.get(normalizeId(id));
  } catch {
    return undefined;
  }
}
