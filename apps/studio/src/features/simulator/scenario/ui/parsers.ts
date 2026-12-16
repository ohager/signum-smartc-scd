import type { EncodeError } from "@/features/inspector/model/encode";
import { t } from "@/i18n/runtime";
import { parseCell, signaToNqt, type CellFormat } from "../message-codec";
import type { Parsed } from "./commit-input";

/* Cell parsers for the scenario table: the codecs' results with the error worded. */

const worded = (r: { ok: true; value: string } | { ok: false; error: EncodeError }): Parsed =>
  r.ok ? r : { ok: false, error: t(`asm-editor.params.error.${r.error}`) };

export const parseId = (input: string): Parsed => {
  const v = input.trim().replace(/_/g, "");
  return /^\d+$/.test(v) ? { ok: true, value: v } : { ok: false, error: t("simulator.scenario.table.idInvalid") };
};

export const parseBlock = (input: string): Parsed => {
  const v = input.trim();
  return /^\d+$/.test(v) && Number(v) >= 1 && Number.isSafeInteger(Number(v))
    ? { ok: true, value: v }
    : { ok: false, error: t("simulator.scenario.table.blockInvalid") };
};

export const parseSigna = (input: string): Parsed => worded(signaToNqt(input.trim()));

/** "" stays "" (clears the cell or field); anything else must parse in the cell's format. */
export const parseCellInput =
  (format: CellFormat) =>
  (input: string): Parsed =>
    input.trim() === "" ? { ok: true, value: "" } : worded(parseCell(input, format));
