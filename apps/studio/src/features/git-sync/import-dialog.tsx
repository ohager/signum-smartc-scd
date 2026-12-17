import { DocsLink } from "@/components/ui/docs-link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/i18n/runtime";
import { GitHubImportPanel } from "./github-import-panel";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportFromGitHubDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("project.git.import.title")}</DialogTitle>
          <DialogDescription>
            {t("project.git.import.description")}{" "}
            <DocsLink page="guides/github-sync" className="whitespace-nowrap text-[var(--accent-2)] underline-offset-2 hover:underline">
              {t("common.docs.readGuide")} ↗
            </DocsLink>
          </DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so every opening starts a fresh import. */}
        {open && <GitHubImportPanel onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}
