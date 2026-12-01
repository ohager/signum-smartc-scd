import type * as Monaco from "monaco-editor";
import { toMarkers } from "@/features/analysis/diagnostics";
import { formatSigna, gasFinding } from "@/features/analysis/lint/rules/activation-below-gas";
import { gasClient, type GasResult } from "@/features/analysis/worker/analysis-client";

/** Its own owner, so a lint run never wipes the gas warning and vice versa. */
export const GAS_OWNER = "smartc-gas";

export type GasCheck =
  | { state: "idle" }
  | { state: "running" }
  /** The activation amount covers the worst case; amounts in SIGNA. */
  | { state: "ok"; worstCase: string; activation: string; atLeast: boolean }
  /** The `activation-below-gas` warning, first line of its marker text. */
  | { state: "warning"; message: string }
  /** No report: the contract does not compile, or the analysis itself failed. */
  | { state: "failed"; message: string };

type MonacoLike = {
  MarkerSeverity: { Error: number; Warning: number; Info: number };
  editor: Pick<typeof Monaco.editor, "setModelMarkers">;
};
type ModelLike = Pick<Monaco.editor.ITextModel, "uri" | "getValue" | "getVersionId" | "isDisposed">;
type GasClientLike = { gas(key: string, source: string, loopCap: number | undefined): Promise<GasResult | null> };

/*
 * The editor's on-demand gas check (#55). The analysis takes seconds on contracts with
 * long loops, so it is not part of the as-you-type lint; Compile and "Check gas" run it.
 * It shows as the same `activation-below-gas` warning the lint used to give.
 *
 * Resolves null when the answer no longer applies: the user edited the model meanwhile,
 * a newer check of the same model replaced this one, or the worker failed.
 */
export async function runGasCheck(
  monaco: MonacoLike,
  model: ModelLike,
  client: GasClientLike = gasClient(),
): Promise<GasCheck | null> {
  const version = model.getVersionId();
  const report = await client.gas(model.uri.toString(), model.getValue(), undefined);
  if (report === null || model.isDisposed() || model.getVersionId() !== version) return null;

  const markers = toMarkers(gasFinding(report), monaco.MarkerSeverity);
  monaco.editor.setModelMarkers(model as Monaco.editor.ITextModel, GAS_OWNER, markers);

  if (!report.ok) return { state: "failed", message: report.error.message };
  if (markers.length > 0) return { state: "warning", message: markers[0]!.message.split("\n")[0]! };
  return {
    state: "ok",
    worstCase: formatSigna(report.worstCasePlanck),
    activation: formatSigna(report.activationAmountPlanck),
    atLeast: !report.worstCaseComplete,
  };
}

/** The gas result describes one version of the text; an edit makes it stale. */
export function clearGasCheck(monaco: MonacoLike, model: ModelLike): void {
  monaco.editor.setModelMarkers(model as Monaco.editor.ITextModel, GAS_OWNER, []);
}

/** Stops a check still running for this model; its answer would be stale. */
export function cancelGasCheck(model: Pick<ModelLike, "uri">, client: { cancel(key: string): void } = gasClient()): void {
  client.cancel(`gas:${model.uri.toString()}`);
}
