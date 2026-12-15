import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { t } from "@/i18n/runtime";
import type { ScenarioTx } from "../scenario.types";
import { formatCell, messageOf, type CellFormat } from "../message-codec";
import { methodChoices, resolveMethod, type MethodDefine } from "../method-names";
import { addMessage, messageToLongs, removePage, setMessageCell, setMessageText } from "../scenario-edits";
import { CommitInput } from "./commit-input";
import { parseCellInput } from "./parsers";
import type { Write } from "./write";

const FORMATS: CellFormat[] = ["dec", "hex", "text"];
const SMALL_BUTTON = "px-1 text-[10px] text-muted-foreground hover:text-foreground disabled:opacity-40";

/**
 * A transaction's message as pages of 4 longs (one `readMessage` page each). The first
 * long is the method code and shows its `#define` name. Cell formats are view state only.
 */
export function MessageGrid({
  tx,
  index,
  readOnly,
  defines,
  write,
}: {
  tx: ScenarioTx;
  index: number;
  readOnly: boolean;
  defines: MethodDefine[];
  write: Write;
}) {
  const [formats, setFormats] = useState<Record<number, CellFormat>>({});
  const [wantedPages, setWantedPages] = useState(0);
  const view = messageOf(tx);

  if (view.kind === "none") {
    return readOnly ? (
      <span className="text-muted-foreground">—</span>
    ) : (
      <button type="button" className={SMALL_BUTTON} onClick={() => write((text) => addMessage(text, index))}>
        {t("simulator.scenario.table.addMessage")}
      </button>
    );
  }

  if (view.kind === "text") {
    return (
      <div className="flex items-center gap-1">
        <CommitInput
          label={t("simulator.scenario.table.message")}
          className="font-sans"
          value={view.text ?? ""}
          parse={(v) => ({ ok: true, value: v })}
          onCommit={(v) => write((text) => setMessageText(text, index, v))}
          disabled={readOnly}
        />
        {!readOnly && (
          <button
            type="button"
            className={SMALL_BUTTON + " whitespace-nowrap"}
            title={t("simulator.scenario.table.toLongsHint")}
            onClick={() => write((text) => messageToLongs(text, index))}
          >
            {t("simulator.scenario.table.toLongs")}
          </button>
        )}
      </div>
    );
  }

  const longs = view.longs;
  const pages = Math.max(1, Math.ceil(longs.length / 4), wantedPages);
  const method = longs[0] !== undefined ? resolveMethod(longs[0], defines) : null;
  const choices = methodChoices(defines);
  const cycle = (cell: number) =>
    setFormats((f) => ({ ...f, [cell]: FORMATS[(FORMATS.indexOf(f[cell] ?? "dec") + 1) % FORMATS.length]! }));

  return (
    <div className="flex flex-col gap-0.5">
      {view.kind === "hex" && (
        <span className="text-[10px] text-muted-foreground" title={t("simulator.scenario.table.hexHint")}>
          messageHex {/* i18n-ignore — the field's name */}
        </span>
      )}
      {Array.from({ length: pages }, (_, page) => (
        <div key={page} className="flex items-center gap-1">
          <span className="w-6 shrink-0 text-[10px] text-muted-foreground">{t("simulator.scenario.table.page", { page })}</span>
          {Array.from({ length: 4 }, (_, k) => {
            const cell = page * 4 + k;
            const format = formats[cell] ?? "dec";
            const value = longs[cell];
            return (
              <div key={cell} className="flex w-36 min-w-0 items-center">
                <button
                  type="button"
                  className={SMALL_BUTTON + " w-7 shrink-0"}
                  title={t("simulator.scenario.table.formatHint", { format })}
                  onClick={() => cycle(cell)}
                >
                  {format}
                </button>
                <CommitInput
                  label={t("simulator.scenario.table.cell", { page, cell: k })}
                  value={value === undefined ? "" : formatCell(value, format)}
                  parse={parseCellInput(format)}
                  onCommit={(v) => write((text) => setMessageCell(text, index, cell, v))}
                  disabled={readOnly}
                  title={cell === 0 && method?.others.length ? t("simulator.scenario.table.alsoMatches", { names: method.others.join(", ") }) : undefined}
                />
              </div>
            );
          })}
          {page === 0 && (method || (!readOnly && choices.length > 0)) && (
            <div className="flex items-center">
              {method && <span className="font-mono text-[11px] text-[var(--accent-3)]">{method.name}</span>}
              {!readOnly && choices.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger className={SMALL_BUTTON} title={t("simulator.scenario.table.pickMethod")}>
                    <ChevronDown className="h-3 w-3" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {choices.map((d) => (
                      <DropdownMenuItem key={d.name} onSelect={() => write((text) => setMessageCell(text, index, 0, d.value))}>
                        <span className="font-mono text-xs">
                          {d.name} = {d.value}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
          {!readOnly && page * 4 < longs.length && (
            <button
              type="button"
              className={SMALL_BUTTON}
              title={t("simulator.scenario.table.removePage", { page })}
              onClick={() => write((text) => removePage(text, index, page))}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      ))}
      {!readOnly && (
        <button type="button" className={SMALL_BUTTON + " self-start"} onClick={() => setWantedPages(pages + 1)}>
          {t("simulator.scenario.table.addPage")}
        </button>
      )}
    </div>
  );
}
