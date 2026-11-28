import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import type { ProjectSummary } from "@/features/home/project-summary";
import { RepoLocation } from "@/features/git-sync/repo-location";
import { SyncStatusBadge } from "@/features/git-sync/sync-status-badge";
import { findFolderChainToFile } from "@/features/project/tree-reveal";
import { useFileSystem } from "@/hooks/use-file-system";
import { revealFileRequestAtom } from "@/stores/project-tree-atoms";
import { useSetAtom } from "jotai";
import { FolderIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { t } from "@/i18n/runtime";

interface Props {
  projects: ProjectSummary[];
}

export function ProjectGrid({ projects }: Props) {
  const fs = useFileSystem();
  const navigate = useNavigate();
  const setRevealRequest = useSetAtom(revealFileRequestAtom);

  const open = (project: ProjectSummary) => {
    if (!project.mainFileId) return;
    const chain = findFolderChainToFile(fs, project.mainFileId);
    if (chain.length) {
      setRevealRequest({ fileId: project.mainFileId, folderIds: new Set(chain) });
    }
    navigate(`/projects/${project.id}/files/${project.mainFileId}`);
  };

  return (
    <section className="px-6 py-6">
      <h2 className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {t("home.projects.heading")}
        <span className="h-px flex-1 bg-border" />
      </h2>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <Panel
              variant="bracketed"
              className="motion-control group h-full hover:border-[var(--accent-2)]"
            >
              <div className="flex h-full flex-col gap-3 p-4">
                <div className="flex items-center gap-2">
                  <FolderIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-[var(--accent-2)]" />
                  <span className="truncate text-sm font-medium">{project.name}</span>
                  <SyncStatusBadge projectId={project.id} />
                </div>

                <RepoLocation projectId={project.id} className="-mt-2" />

                <p className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {t("home.projects.files", { count: project.fileCount })}
                  {project.mainFileId ? "" : t("home.projects.nothingToOpen")}
                </p>

                <Button
                  size="sm"
                  variant="outline"
                  className="mt-auto w-full"
                  disabled={!project.mainFileId}
                  onClick={() => open(project)}
                >
                  {t("common.actions.open")}
                </Button>
              </div>
            </Panel>
          </li>
        ))}
      </ul>
    </section>
  );
}
