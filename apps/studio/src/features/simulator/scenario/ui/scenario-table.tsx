import { useId, useMemo } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { ToolbarButton } from "@/components/ui/surface-toolbar.tsx";
import { t } from "@/i18n/runtime";
import type { DocRead } from "../scenario-doc";
import { nqtToSigna } from "../message-codec";
import { methodDefines } from "../method-names";
import { normalizeId } from "../scenario-v3";
import {
  addTransaction,
  convertToV3,
  deleteTransaction,
  duplicateTransaction,
  setAmount,
  setBlock,
  setDescription,
  setRecipient,
  setSender,
} from "../scenario-edits";
import { AccountsStrip } from "./accounts-strip";
import { CommitInput } from "./commit-input";
import { DescriptionButton } from "./description-button";
import { accountLabels, labelOf } from "./labels";
import { MessageGrid } from "./message-grid";
import { parseBlock, parseId, parseSigna } from "./parsers";
import type { Write } from "./write";

const HEAD = "px-1.5 py-1 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";
const CELL = "px-1.5 py-0.5 align-top";
const ICON_BUTTON = "p-0.5 text-muted-foreground hover:text-foreground";

type Doc = Extract<DocRead, { ok: true }>;

/** An account id input with its name next to it, and the known accounts to pick from. */
function AccountCell({
  value,
  labels,
  list,
  label,
  readOnly,
  onCommit,
}: {
  value: string;
  labels: Map<string, string>;
  list: string;
  label: string;
  readOnly: boolean;
  onCommit: (v: string) => void;
}) {
  const name = labelOf(labels, value);
  return (
    <div className="flex items-center gap-1">
      <CommitInput label={label} className="w-24" value={value} parse={parseId} onCommit={onCommit} disabled={readOnly} list={list} />
      {name && <span className="truncate text-[11px] text-[var(--accent-3)]">{name}</span>}
    </div>
  );
}

/**
 * A scenario as a table (#50): one row per transaction, in file order (the order the
 * simulator submits within a block). Every edit goes through `write` as one node-level
 * change to the file. A v2 file is shown read-only until it is converted.
 */
export function ScenarioTable({ doc, write, contractSource }: { doc: Doc; write: Write; contractSource: string | null }) {
  const { scenario, contractId, descriptions } = doc;
  const readOnly = doc.version === 2;
  const listId = useId();
  const defines = useMemo(() => (contractSource ? methodDefines(contractSource) : []), [contractSource]);
  const labels = accountLabels(scenario, contractId);
  const known = [...new Set([...labels.keys(), ...scenario.transactions.flatMap((tx) => [normalizeId(tx.sender), normalizeId(tx.recipient)])])];
  const last = scenario.transactions.length - 1;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto text-xs">
      {readOnly && (
        <div className="flex items-center gap-3 border-b bg-muted/40 px-3 py-2">
          <span>{t("simulator.scenario.table.v2Banner")}</span>
          <ToolbarButton weight="primary" onClick={() => write(convertToV3)}>
            {t("simulator.scenario.table.convert")}
          </ToolbarButton>
        </div>
      )}
      <AccountsStrip scenario={scenario} contractId={contractId} readOnly={readOnly} write={write} />
      <datalist id={listId}>
        {known.map((id) => (
          <option key={id} value={id}>
            {labelOf(labels, id) ?? ""}
          </option>
        ))}
      </datalist>
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-10 bg-background">
          <tr className="border-b">
            <th className={HEAD + " w-5"}>
              <span className="sr-only">{t("simulator.scenario.table.description")}</span>
            </th>
            <th className={HEAD}>{t("simulator.scenario.table.block")}</th>
            <th className={HEAD}>{t("simulator.scenario.table.sender")}</th>
            <th className={HEAD}>{t("simulator.scenario.table.recipient")}</th>
            <th className={HEAD}>{t("simulator.scenario.table.amount")}</th>
            <th className={HEAD}>{t("simulator.scenario.table.message")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {scenario.transactions.map((tx, i) => (
            <tr key={i} className={"border-b " + (i % 2 ? "bg-muted/30" : "")}>
              <td className={CELL + " w-5 pt-1"}>
                <DescriptionButton
                  value={descriptions[i] ?? ""}
                  row={i + 1}
                  readOnly={readOnly}
                  onCommit={(v) => write((text) => setDescription(text, i, v))}
                />
              </td>
              <td className={CELL + " w-14"}>
                <CommitInput
                  label={t("simulator.scenario.table.block")}
                  value={String(Number(tx.blockheight) + 1)}
                  parse={parseBlock}
                  onCommit={(v) => write((text) => setBlock(text, i, Number(v)))}
                  disabled={readOnly}
                />
              </td>
              <td className={CELL}>
                <AccountCell
                  label={t("simulator.scenario.table.sender")}
                  value={normalizeId(tx.sender)}
                  labels={labels}
                  list={listId}
                  readOnly={readOnly}
                  onCommit={(v) => write((text) => setSender(text, i, v))}
                />
              </td>
              <td className={CELL}>
                <AccountCell
                  label={t("simulator.scenario.table.recipient")}
                  value={normalizeId(tx.recipient)}
                  labels={labels}
                  list={listId}
                  readOnly={readOnly}
                  onCommit={(v) => write((text) => setRecipient(text, i, v))}
                />
              </td>
              <td className={CELL + " w-28"}>
                <CommitInput
                  label={t("simulator.scenario.table.amount")}
                  className="text-right"
                  value={nqtToSigna(tx.amount)}
                  parse={parseSigna}
                  onCommit={(v) => write((text) => setAmount(text, i, v))}
                  disabled={readOnly}
                />
              </td>
              <td className={CELL}>
                <MessageGrid tx={tx} index={i} readOnly={readOnly} defines={defines} write={write} />
              </td>
              <td className={CELL + " w-16 whitespace-nowrap"}>
                {!readOnly && (
                  <>
                    <button type="button" className={ICON_BUTTON} title={t("simulator.scenario.table.addBelow")} onClick={() => write((text) => addTransaction(text, i))}>
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className={ICON_BUTTON} title={t("simulator.scenario.table.duplicate")} onClick={() => write((text) => duplicateTransaction(text, i))}>
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className={ICON_BUTTON} title={t("simulator.scenario.table.delete")} onClick={() => write((text) => deleteTransaction(text, i))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!readOnly && (
        <div className="px-3 py-2">
          <ToolbarButton onClick={() => write((text) => addTransaction(text, last < 0 ? null : last))}>
            {t("simulator.scenario.table.addTransaction")}
          </ToolbarButton>
        </div>
      )}
    </div>
  );
}
