import { useState } from "react";
import { X } from "lucide-react";
import { t } from "@/i18n/runtime";
import { Section } from "../../ui/debug-primitives";
import type { ScenarioFile } from "../scenario.types";
import { normalizeId } from "../scenario-v3";
import { nqtToSigna } from "../message-codec";
import { removeAccount, setAccount, setContractId } from "../scenario-edits";
import { CommitInput } from "./commit-input";
import { parseId, parseSigna } from "./parsers";
import type { Write } from "./write";

const HEAD = "px-1.5 py-0.5 text-left font-normal text-muted-foreground";
const SMALL_BUTTON = "px-1 text-[10px] text-muted-foreground hover:text-foreground disabled:opacity-40";

/**
 * Who is who in the scenario: the creator, the contract and the `accounts[]` entries
 * with their labels and pre-funding.
 */
export function AccountsStrip({
  scenario,
  contractId,
  readOnly,
  write,
}: {
  scenario: ScenarioFile;
  contractId: string | null;
  readOnly: boolean;
  write: Write;
}) {
  const [adding, setAdding] = useState("");
  const accounts = scenario.accounts ?? [];
  const recipients = new Set(scenario.transactions.map((tx) => normalizeId(tx.recipient)));
  const creator = normalizeId(scenario.creator ?? "555");

  return (
    <Section label={t("simulator.scenario.table.accounts")} count={accounts.length}>
      <div className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
        <span>
          <span className="text-muted-foreground">{t("simulator.scenario.table.creator")}</span> {creator}
        </span>
        <label className="flex items-center gap-1">
          <span className="text-muted-foreground">{t("simulator.scenario.table.contractId")}</span>
          <CommitInput
            label={t("simulator.scenario.table.contractId")}
            className="w-28"
            value={scenario.contractId !== undefined ? normalizeId(scenario.contractId) : ""}
            placeholder={contractId ?? ""}
            disabled={readOnly}
            parse={(input) =>
              input.trim() === ""
                ? recipients.size > 1
                  ? { ok: false, error: t("simulator.scenario.table.contractIdNeeded") }
                  : { ok: true, value: "" }
                : parseId(input)
            }
            onCommit={(v) => write((text) => setContractId(text, v === "" ? null : v))}
          />
        </label>
      </div>
      <table className="w-full border-collapse font-mono text-[11px]">
        <thead>
          <tr>
            <th className={HEAD}>{t("simulator.scenario.table.id")}</th>
            <th className={HEAD}>{t("simulator.scenario.table.label")}</th>
            <th className={HEAD}>{t("simulator.scenario.table.balance")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {accounts.map((a, i) => {
            const id = normalizeId(a.id);
            return (
              <tr key={id + ":" + i} className={i % 2 ? "bg-muted/40" : ""}>
                <td className="px-1.5 py-0.5">{id}</td>
                <td className="px-1.5 py-0.5">
                  <CommitInput
                    label={t("simulator.scenario.table.label")}
                    className="font-sans"
                    value={a.label ?? ""}
                    disabled={readOnly}
                    parse={(v) => ({ ok: true, value: v.trim() })}
                    onCommit={(v) => write((text) => setAccount(text, id, { label: v === "" ? null : v }))}
                  />
                </td>
                <td className="px-1.5 py-0.5">
                  <CommitInput
                    label={t("simulator.scenario.table.balance")}
                    value={a.balance !== undefined ? nqtToSigna(a.balance) : ""}
                    disabled={readOnly}
                    parse={(v) => (v.trim() === "" ? { ok: true, value: "" } : parseSigna(v))}
                    onCommit={(v) => write((text) => setAccount(text, id, { balance: v === "" ? null : v }))}
                  />
                </td>
                <td className="w-6">
                  {!readOnly && (
                    <button
                      type="button"
                      className={SMALL_BUTTON}
                      title={t("simulator.scenario.table.removeAccount")}
                      onClick={() => write((text) => removeAccount(text, id))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!readOnly && (
        <form
          className="mt-1 flex items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            const r = parseId(adding);
            if (!r.ok) return;
            write((text) => setAccount(text, r.value, {}));
            setAdding("");
          }}
        >
          <input
            aria-label={t("simulator.scenario.table.accountIdPlaceholder")}
            className="h-6 w-36 border border-[var(--border-1)] bg-transparent px-1 font-mono text-[11px] outline-none focus:border-ring"
            placeholder={t("simulator.scenario.table.accountIdPlaceholder")}
            value={adding}
            onChange={(e) => setAdding(e.target.value)}
          />
          <button type="submit" className={SMALL_BUTTON} disabled={!parseId(adding).ok}>
            {t("simulator.scenario.table.addAccount")}
          </button>
        </form>
      )}
    </Section>
  );
}
