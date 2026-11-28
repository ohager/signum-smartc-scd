import { Page, PageContent } from "@/components/ui/page";
import { useFileSystem } from "@/hooks/use-file-system";
import { summarizeProjects, type ProjectSummary } from "@/features/home/project-summary";
import { Hero } from "@/features/home/hero";
import { HomeFooter } from "@/features/home/docs-entry";
import { HowItWorks } from "@/features/home/how-it-works";
import { ContinueList } from "@/features/home/continue-list";
import { ProjectGrid } from "@/features/home/project-grid";
import { LearnRail } from "@/features/home/learn-rail";
import { SmallScreenNotice } from "@/features/home/small-screen-notice";
import { useRecentFiles } from "@/hooks/use-recent-files";
import { acceptedFileType } from "@/features/project/filetype-icons";
import { uniqueName } from "@/features/project/file-naming";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { t } from "@/i18n/runtime";
import { ImportFromGitHubDialog } from "@/features/git-sync/import-dialog";

export function HomePage() {
  const fs = useFileSystem();
  const [projects, setProjects] = useState<ProjectSummary[]>(() => summarizeProjects(fs));
  const recents = useRecentFiles();

  // Keep the page live: creating, deleting, renaming or moving anything in the
  // workspace re-summarizes. Same subscription the sidebar uses.
  useEffect(() => {
    const refresh = () => setProjects(summarizeProjects(fs));
    fs.addEventListener("file:*", refresh);
    fs.addEventListener("folder:*", refresh);
    fs.addEventListener("fs:reloaded", refresh);
    return () => {
      fs.removeEventListener("file:*", refresh);
      fs.removeEventListener("folder:*", refresh);
      fs.removeEventListener("fs:reloaded", refresh);
    };
  }, []);

  const [isGitHubImportOpen, setIsGitHubImportOpen] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  const onImportProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    try {
      if (file) {
        const rootNames = fs.listFolderContents().folders.map((f) => f.metadata.name);
        const base = file.name.replace(/\.zip$/i, "");
        const folderId = await fs.createFolder(fs.rootFolderId, uniqueName(base, rootNames));
        const bytes = new Uint8Array(await file.arrayBuffer());
        const res = await fs.transfer.importZip(folderId, bytes, acceptedFileType);
        toast.success(
          res.skipped
            ? t("common.import.doneWithSkipped", { count: res.imported, skipped: res.skipped })
            : t("common.import.done", { count: res.imported }),
        );
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      e.target.value = "";
    }
  };

  const isEmptyWorkspace = projects.length === 0;

  return (
    <Page>
      <PageContent className="overflow-y-auto">
        <input ref={importInputRef} type="file" accept=".zip" hidden onChange={onImportProject} />

        <ImportFromGitHubDialog open={isGitHubImportOpen} onOpenChange={setIsGitHubImportOpen} />

        <SmallScreenNotice />

        <Hero
          variant={isEmptyWorkspace ? "full" : "band"}
          onImportClick={() => importInputRef.current?.click()}
          onImportGitHubClick={() => setIsGitHubImportOpen(true)}
        />

        <div className="flex flex-col lg:flex-row">
          <div className="min-w-0 flex-1">
            {!isEmptyWorkspace && <ContinueList recents={recents} />}
            {!isEmptyWorkspace && <ProjectGrid projects={projects} />}
            <HowItWorks />
          </div>
          <LearnRail />
        </div>
        <HomeFooter />
      </PageContent>
    </Page>
  );
}
