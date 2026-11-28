import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Page, PageContent, PageHeader } from "@/components/ui/page";
import { useFileSystem } from "@/hooks/use-file-system.ts";
import { useProjectFacts } from "@/features/workflow/use-project-facts";
import { DeploymentView } from "@/features/asm-editor/deployment-view/deployment-view";
import type { MachineData } from "@/features/asm-editor/machine-data";
import { SmartC } from "smartc-signum-compiler";
import { AreaHelp } from "@/components/ui/area-help";
import { DocsLink } from "@/components/ui/docs-link";
import { InspectDeployedButton } from "@/features/inspector/ui/inspect-deployed-button";
import { t } from "@/i18n/runtime";

/**
 * Publishing the project's contract.
 *
 * Compiles the contract source here rather than reading the `.asm` file: that
 * file is a build product which may have been hand-edited, and deploying a
 * stale or altered assembly is a mistake worth making impossible.
 *
 * `SmartC` directly rather than `analyzeWithCompiler`, because this needs the
 * machine code and not just the verdict.
 */
export function DeployPage() {
  const fs = useFileSystem();
  const { projectId: routeFolderId = "" } = useParams<{ projectId: string }>();
  const { contract: choice, projectId } = useProjectFacts(routeFolderId);
  const contract = choice?.contract ?? null;

  const [machineData, setMachineData] = useState<MachineData | null>(null);
  const [source, setSource] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!contract) return;

    let cancelled = false;

    async function compile() {
      const { content } = await fs.loadFile<string>(contract!.id);
      if (cancelled) return;

      try {
        const compiler = new SmartC({ language: "C", sourceCode: content ?? "" });
        setMachineData(compiler.compile().getMachineCode());
        setSource(content ?? "");
        setError(null);
      } catch (e: any) {
        setError(e.message);
      }
    }

    compile().catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [fs, contract?.id, contract?.lastModified]);

  if (!contract) return <Navigate to="/" replace />;

  return (
    <Page>
      <PageHeader>
        <h1 className="text-sm font-semibold">{t("common.pages.deploy")}</h1>
        <Badge variant="secondary">Signum</Badge>
        <AreaHelp label={t("common.pages.deployHelp.title")} docsPage="guides/deploying">
          <p className="font-medium">{t("common.pages.deployHelp.title")}</p>
          <p>{t("common.pages.deployHelp.text")}</p>
        </AreaHelp>
      </PageHeader>
      {/* No `overflow-auto` here: `DeploymentView` wraps itself in an
          `AdaptiveScrollArea`, and two scroll containers give two scrollbars. */}
      <PageContent className="p-4">
        {error && (
          <p className="text-sm" style={{ color: "var(--mag)" }}>
            <span aria-hidden>● </span>
            {t("common.pages.notCompiling", { error })}
          </p>
        )}
        {!error && !machineData && <p className="text-sm">{t("common.pages.compiling")}</p>}
        {machineData && (
          <DeploymentView
            data={machineData}
            source={source}
            successAction={(transactionId) => (
              <div className="flex flex-wrap items-center gap-3">
                <InspectDeployedButton
                  projectFolderId={projectId}
                  sourceFileId={contract.id}
                  contractId={transactionId}
                />
                <DocsLink page="guides/calling-contracts" className="text-sm underline underline-offset-4">
                  {t("common.docs.callContract")} ↗
                </DocsLink>
              </div>
            )}
          />
        )}
      </PageContent>
    </Page>
  );
}
