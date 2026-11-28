import type { ReactNode } from "react";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDocsUrl } from "@/components/ui/docs-link";
import type { DocsPage } from "@/lib/docs-links";
import { t } from "@/i18n/runtime";

/**
 * The `?` beside an area's title: hover for the area's model in a few lines,
 * click for its guide in the docs.
 *
 * The trigger is the link itself rather than a button with a link inside the
 * tooltip — tooltip content is not reachable by keyboard or touch, a link is.
 * No TooltipProvider here: `Tooltip` in components/ui/tooltip.tsx wraps its own.
 */
export function AreaHelp({
  label,
  docsPage,
  children,
}: {
  label: string;
  docsPage: DocsPage;
  children: ReactNode;
}) {
  const href = useDocsUrl(docsPage);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className="shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]"
        >
          <HelpCircle className="h-4 w-4 text-[var(--dim)] hover:text-[var(--text)]" />
        </a>
      </TooltipTrigger>
      <TooltipContent className="max-w-sm space-y-1 text-xs">
        {children}
        {/* Dimmed from the tooltip's own foreground: muted-foreground is
            unreadable on the accent-coloured tooltip ground. */}
        <p className="pt-1 opacity-75">↗ {t("common.docs.openGuide")}</p>
      </TooltipContent>
    </Tooltip>
  );
}
