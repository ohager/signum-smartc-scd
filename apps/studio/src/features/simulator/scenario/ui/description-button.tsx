import { useState } from "react";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { t } from "@/i18n/runtime";
import { cn } from "@/lib/utils";

/**
 * A transaction's description as a `?` in its row: hover or focus shows the whole text,
 * click opens it for editing. A row without one shows a faint `?` to add one, or nothing
 * when the table is read-only.
 */
export function DescriptionButton({
  value,
  row,
  readOnly,
  onCommit,
}: {
  value: string;
  /** The row's number as the user sees it, counted from 1. */
  row: number;
  readOnly: boolean;
  onCommit: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const described = value.trim() !== "";
  if (!described && readOnly) return null;

  const label = described ? `${t("simulator.scenario.table.description")}: ${value}` : t("simulator.scenario.table.describe");
  const save = () => {
    if (draft !== value) onCommit(draft);
    setOpen(false);
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={label}
            aria-disabled={readOnly || undefined}
            className={cn(
              "p-0.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]",
              described ? "text-[var(--accent-3)] hover:text-foreground" : "text-muted-foreground/40 hover:text-foreground",
              readOnly && "cursor-default",
            )}
            onClick={() => {
              if (readOnly) return;
              setDraft(value);
              setOpen(true);
            }}
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-xs whitespace-pre-wrap text-left text-pretty">
          {described ? value : t("simulator.scenario.table.describe")}
        </TooltipContent>
      </Tooltip>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("simulator.scenario.table.descriptionTitle", { row: String(row) })}</DialogTitle>
            <DialogDescription>{t("simulator.scenario.table.descriptionHint")}</DialogDescription>
          </DialogHeader>
          <Textarea
            aria-label={t("simulator.scenario.table.description")}
            autoFocus
            rows={5}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                save();
              }
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("common.actions.cancel")}
            </Button>
            <Button variant="accent" onClick={save}>
              {t("common.actions.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
