import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/i18n/runtime";
import type { PushConfirmQueue } from "./push-confirm-queue";

/*
 * Opens by itself while an assistant push waits for the user. Closing it any other
 * way than Commit & Push counts as Deny, so an agent never waits on a hidden prompt.
 */
export function PushConfirmDialog({ queue }: { queue: PushConfirmQueue }) {
  const req = useSyncExternalStore(
    (fn) => queue.subscribe(fn),
    () => queue.current(),
  );
  const [message, setMessage] = useState("");
  useEffect(() => setMessage(req?.message ?? ""), [req]);
  if (!req) return null;

  const target = [req.repo, req.branch, req.folder].filter((s) => s !== "").join(" · ");
  const flagged = [
    ...req.upserts.map((path) => ({ path, flag: "M" })),
    ...req.deletes.map((path) => ({ path, flag: "D" })),
  ].sort((a, b) => (a.path < b.path ? -1 : 1));

  return (
    <Dialog open onOpenChange={(open) => !open && queue.answer(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("project.git.pushConfirm.title")}</DialogTitle>
          <DialogDescription>{t("project.git.pushConfirm.description", { target })}</DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label>{t("project.git.pushConfirm.changes")}</Label>
          <ul className="max-h-40 overflow-y-auto font-mono text-xs">
            {flagged.map((f) => (
              <li key={f.path}>
                {f.flag} {f.path}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="push-confirm-message">{t("project.git.pushConfirm.message")}</Label>
          <Textarea
            id="push-confirm-message"
            value={message}
            rows={5}
            className="font-mono"
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => queue.answer(null)}>
            {t("project.git.pushConfirm.deny")}
          </Button>
          <Button disabled={!message.trim()} onClick={() => queue.answer({ message })}>
            {t("project.git.pushConfirm.push")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
