import type { ReactNode } from "react";
import { useTheme } from "next-themes";
import { docsUrl, type DocsPage } from "@/lib/docs-links";
import { activeLocale } from "@/i18n/runtime";

/** A docs URL in the Studio's language and the climate it is wearing right now. */
export function useDocsUrl(page: DocsPage, anchor?: string): string {
  const { theme } = useTheme();
  return docsUrl(page, { anchor, climate: theme, locale: activeLocale() });
}

/** A link into the docs, opened in a new tab so the Studio stays where it was. */
export function DocsLink({
  page,
  anchor,
  className,
  children,
}: {
  page: DocsPage;
  anchor?: string;
  className?: string;
  children: ReactNode;
}) {
  const href = useDocsUrl(page, anchor);
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  );
}
