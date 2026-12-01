import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { useAtomValue, useSetAtom } from "jotai";
import { Play, Square } from "lucide-react";
import { Page, PageContent, PageHeader } from "@/components/ui/page";
import { SurfaceToolbar, ToolbarButton, ToolbarDiagnostic, ToolbarReadout } from "@/components/ui/surface-toolbar";
import { useFileSystem } from "@/hooks/use-file-system.ts";
import { useProjectFacts } from "@/features/workflow/use-project-facts";
import { findProjectOfFolder } from "@/features/project/project-root";
import { isTestEntry } from "@/features/testbed/project-snapshot";
import { initialRunState } from "@/features/testbed/test-run-model";
import { latestRunAtom } from "@/features/testbed/test-trace-store";
import { groupSuiteByFile, type SuiteFile } from "@/features/testbed/suite/suite-model";
import { editorHandoff, pickSuiteRun, suiteRunsAtom } from "@/features/testbed/suite/suite-store";
import { shouldAutoRun } from "@/features/testbed/suite/auto-run";
import { suiteRunner } from "@/features/testbed/studio-run";
import { t } from "@/i18n/runtime";

const MARK: Record<SuiteFile["status"], { glyph: string; color: string }> = {
  passed: { glyph: "✓", color: "var(--green)" },
  failed: { glyph: "✗", color: "var(--mag)" },
  running: { glyph: "…", color: "var(--accent-2)" },
  pending: { glyph: "·", color: "var(--dim)" },
};

/**
 * Every test file of a project, run together (#47). The page answers "what is
 * broken"; fixing happens in the test editor, which a click on a failure opens at
 * that test with this run's results already in it.
 */
export function TestsPage() {
  const fs = useFileSystem();
  const navigate = useNavigate();
  const { projectId: routeFolderId = "" } = useParams<{ projectId: string }>();
  // Same resolution the rail uses, so the page and the cell agree on the project.
  const { projectId, files } = useProjectFacts(routeFolderId);

  const testFiles = files.filter((f) => isTestEntry(f.path)).sort((a, b) => a.path.localeCompare(b.path));
  const stored = useAtomValue(suiteRunsAtom)[projectId ?? ""];
  const latest = useAtomValue(latestRunAtom);
  const setLatest = useSetAtom(latestRunAtom);
  const sameProject = (folderId: string) => findProjectOfFolder(fs, folderId) === projectId;
  const run = projectId ? pickSuiteRun(stored, latest, sameProject) : undefined;

  useEffect(() => {
    if (projectId && shouldAutoRun(run, testFiles.length)) suiteRunner.start(projectId);
    // Only on arrival: a later result must never restart the suite by itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  if (!projectId) return null;

  const rootPath = fs.getFolder(projectId).path;
  const suite = groupSuiteByFile(run?.state ?? initialRunState(), testFiles.map((f) => f.path), rootPath);
  const idOf = new Map(testFiles.map((f) => [f.path, f.id]));
  const open = (path: string, focusTest?: string) => {
    const fileId = idOf.get(path);
    if (!fileId) return;
    // The editor shows the run through latestRunAtom; hand it back if another run took it.
    const handoff = editorHandoff(latest, run, projectId, sameProject);
    if (handoff) setLatest(handoff);
    navigate(`/projects/${projectId}/files/${fileId}`, focusTest ? { state: { focusTest } } : undefined);
  };

  const counts = run?.state.counts;
  const done = run && !run.running;

  return (
    <Page>
      <PageHeader>
        <h1 className="text-sm font-semibold">{t("testbed.suite.title")}</h1>
      </PageHeader>
      <PageContent className="overflow-hidden">
        <SurfaceToolbar
          verbs={
            testFiles.length > 0 &&
            (run?.running ? (
              <ToolbarButton onClick={() => suiteRunner.stop(projectId)}>
                <Square className="h-4 w-4" />
                {t("testbed.suite.stop")}
              </ToolbarButton>
            ) : (
              <ToolbarButton weight="primary" onClick={() => suiteRunner.start(projectId)}>
                <Play className="h-4 w-4" />
                {t("testbed.suite.runAll")}
              </ToolbarButton>
            ))
          }
          context={
            run?.running ? (
              <span className="text-xs text-[var(--dim)]">{t("testbed.suite.running")}</span>
            ) : run?.stopped ? (
              <ToolbarDiagnostic tone="warning">{t("testbed.suite.stopped")}</ToolbarDiagnostic>
            ) : null
          }
          readout={
            done && counts ? (
              <ToolbarReadout
                items={[
                  { label: "", value: t("testbed.results.passed", { count: counts.passed }), tone: "good" },
                  {
                    label: "",
                    value: t("testbed.results.failed", { count: counts.failed + counts.timedout }),
                    tone: counts.failed + counts.timedout > 0 ? "bad" : undefined,
                  },
                  { label: "", value: t("testbed.results.skipped", { count: counts.skipped + counts.todo }) },
                  { label: "", value: t("testbed.results.duration", { ms: Math.round(run.state.durationMs ?? 0) }) },
                ]}
              />
            ) : null
          }
        />
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {testFiles.length === 0 ? (
            <p className="text-sm text-[var(--dim)]">{t("testbed.suite.noTests")}</p>
          ) : (
            <>
              {!run && <p className="mb-3 text-sm text-[var(--dim)]">{t("testbed.suite.notRun")}</p>}
              <ul className="flex flex-col gap-2">
                {suite.map((file) => (
                  <SuiteFileBlock key={file.path} file={file} onOpen={open} />
                ))}
              </ul>
            </>
          )}
        </div>
      </PageContent>
    </Page>
  );
}

function SuiteFileBlock({ file, onOpen }: { file: SuiteFile; onOpen: (path: string, focusTest?: string) => void }) {
  const mark = MARK[file.status];
  return (
    <li className="border border-[var(--border-1)]">
      <button
        type="button"
        onClick={() => onOpen(file.path)}
        title={t("testbed.suite.openFile", { file: file.label })}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--bg2)]"
      >
        <span aria-hidden style={{ color: mark.color }} className="w-4 text-center">
          {mark.glyph}
        </span>
        <span className="min-w-0 flex-1 truncate font-mono">{file.label}</span>
        {file.status !== "pending" && (
          <span className="shrink-0 font-mono text-xs text-[var(--dim)]">
            {[
              t("testbed.results.passed", { count: file.passed }),
              file.failed > 0 ? t("testbed.results.failed", { count: file.failed }) : null,
              file.skipped > 0 ? t("testbed.results.skipped", { count: file.skipped }) : null,
              t("testbed.results.duration", { ms: Math.round(file.durationMs) }),
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        )}
      </button>
      {(file.failures.length > 0 || file.errors.length > 0) && (
        <ul className="border-t border-[var(--border-1)] py-1">
          {file.errors.map((error, i) => (
            <li key={`e${i}`} className="px-3 py-1 pl-9 text-xs" style={{ color: "var(--mag)" }}>
              {error}
            </li>
          ))}
          {file.failures.map((failure) => (
            <li key={failure.id}>
              <button
                type="button"
                onClick={() => onOpen(file.path, failure.id)}
                className="flex w-full flex-col items-start gap-0.5 px-3 py-1 pl-9 text-left text-xs hover:bg-[var(--bg2)]"
              >
                <span style={{ color: "var(--mag)" }}>{failure.name}</span>
                {failure.message && <span className="text-[var(--dim)]">{failure.message}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
