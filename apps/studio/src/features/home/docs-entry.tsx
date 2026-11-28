import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DocsLink, useDocsUrl } from "@/components/ui/docs-link";
import { t } from "@/i18n/runtime";

/**
 * The home page's ways into the docs: a line under the hero's actions for a
 * first visit, a button in the compact band once there are projects, and a
 * footer that also carries the privacy policy.
 */

const linkClass =
  "text-[var(--text)] underline decoration-[var(--accent-1)] underline-offset-4 hover:text-[var(--accent-1)]";

export function HeroDocsLine() {
  return (
    <p className="text-sm text-muted-foreground">
      {t("home.hero.newHere")}{" "}
      <DocsLink page="quick-start" className={linkClass}>
        {t("home.hero.readQuickStart")}
      </DocsLink>
      <span aria-hidden className="mx-2">
        ·
      </span>
      <DocsLink page="" className={linkClass}>
        {t("home.hero.documentation")} ↗
      </DocsLink>
    </p>
  );
}

export function BandDocsButton() {
  const href = useDocsUrl("");
  return (
    <Button variant="outline" size="sm" asChild>
      <a href={href} target="_blank" rel="noreferrer">
        <BookOpen className="h-4 w-4" />
        {t("home.hero.documentation")}
      </a>
    </Button>
  );
}

export function HomeFooter() {
  const link = "hover:text-[var(--text)]";
  return (
    <footer className="flex shrink-0 justify-center gap-4 border-t px-6 py-4 text-xs text-muted-foreground">
      <DocsLink page="" className={link}>
        {t("home.hero.documentation")}
      </DocsLink>
      <DocsLink page="privacy" className={link}>
        {t("home.footer.privacy")}
      </DocsLink>
    </footer>
  );
}
