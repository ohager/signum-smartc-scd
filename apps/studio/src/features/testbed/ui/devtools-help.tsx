import { AreaHelp } from "@/components/ui/area-help";
import { t } from "@/i18n/runtime";
import { T } from "@/i18n/T";

/**
 * Explains how to use the main-thread debug run, whose order of operations is
 * not guessable — DevTools has to be open before the run starts. Clicking it
 * opens the testing guide.
 */
export function DevToolsHelp() {
  return (
    <AreaHelp label={t("testbed.devtools.label")} docsPage="guides/testing">
      <p className="font-medium">{t("testbed.devtools.title")}</p>
      <ol className="list-inside list-decimal space-y-0.5">
        <li>{t("testbed.devtools.openFirst")}</li>
        <li>{t("testbed.devtools.tick")}</li>
        <li>
          <T k="testbed.devtools.find" components={{ code: <code /> }} />
        </li>
        <li>
          <T k="testbed.devtools.breakpoint" components={{ code: <code /> }} />
        </li>
      </ol>
      <p className="text-muted-foreground">{t("testbed.devtools.freeze")}</p>
    </AreaHelp>
  );
}
