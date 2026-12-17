import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitOnEnter } from "@/components/ui/submit-on-enter";
import { replaceWhitespace } from "@/lib/string";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";
import { useFileSystem } from "@/hooks/use-file-system.ts";
import { FileTypes } from "@/features/project/filetype-icons.tsx";
import { smartcStarter } from "./smartc-starter";
import { EXAMPLE_ENTRY, EXAMPLE_FILES } from "./example-project";
import { DocsLink } from "@/components/ui/docs-link";
import { uniqueName } from "./file-naming";
import { useNavigate } from "react-router";
import { emptyWatchlist } from "@/features/inspector/model/watchlist";
import { t } from "@/i18n/runtime";
import { GitHubImportPanel } from "@/features/git-sync/github-import-panel";

type ProjectType = "example" | "create" | "inspect" | "github";

interface Props {
  close: () => void;
}

export function NewProjectDialog({ close }: Props) {
  // DialogContent unmounts on close, while this component stays mounted with the
  // Dialog. Keeping the state in NewProjectForm makes every opening start fresh.
  // The GitHub import needs the wider dialog; the form marks itself with data-wide.
  return (
    <DialogContent className="sm:max-w-[425px] sm:has-[[data-wide]]:max-w-lg">
      <NewProjectForm close={close} />
    </DialogContent>
  );
}

function NewProjectForm({ close }: Props) {
  const [name, setName] = useState("");
  // Once the user types a name, the GitHub import stops suggesting one.
  const [nameEdited, setNameEdited] = useState(false);
  const [projectType, setProjectType] = useState<ProjectType | string>(
    "create",
  );

  const fs = useFileSystem()
  const navigate = useNavigate();
  const isGitHub = projectType === "github";
  const canSubmit = !isGitHub && name.length > 3;

  const handleCreateClicked = async () => {
    if (!canSubmit) return;

    // Sibling names are unique, and the file system rejects a clash rather
    // than silently merging projects. Every other creating path in the app
    // (New Folder, ZIP import) settles this the same way.
    const takenNames = fs
      .listFolderContents()
      .folders.map((f) => f.metadata.name);
    const folderId = await fs.createFolder(
      fs.rootFolderId,
      uniqueName(name, takenNames),
    );
    const fileName = replaceWhitespace(name);

    if (projectType === "example") {
      // The quick start walks through these exact files, so their names stay
      // as they are; only the project folder takes the chosen name.
      let entryId = "";
      for (const file of EXAMPLE_FILES) {
        const id = await fs.addFile(folderId, file.name, file.type, file.content);
        if (file.name === EXAMPLE_ENTRY) entryId = id;
      }
      close();
      navigate(`/projects/${folderId}/files/${entryId}`);
      return;
    }

    if (projectType === "create") {
      const baseName = fileName.toLowerCase();
      await fs.addFile(
        folderId,
        `${baseName}.smart.c`,
        FileTypes.SmartC,
        smartcStarter(baseName),
      )
    }

    if (projectType === "inspect") {
      const watchlistId = await fs.addFile(
        folderId,
        `${fileName.toLowerCase()}.inspect.json`,
        FileTypes.Watchlist,
        emptyWatchlist(),
      );
      close();
      navigate(`/projects/${folderId}/files/${watchlistId}`);
      return;
    }

    close();
  };

  const description =
    projectType === "example"
      ? t("project.newProject.exampleDescription")
      : projectType === "create"
        ? t("project.newProject.createDescription")
        : isGitHub
          ? t("project.newProject.githubDescription")
          : t("project.newProject.inspectDescription");

  return (
    <SubmitOnEnter onSubmit={handleCreateClicked} isEnabled={canSubmit}>
      <DialogHeader>
        <DialogTitle>{t("project.newProject.title")}</DialogTitle>
        <DialogDescription>
          {description}{" "}
          <DocsLink page={isGitHub ? "guides/github-sync" : "guides/projects-and-files"} className="whitespace-nowrap text-[var(--accent-2)] underline-offset-2 hover:underline">
            {t("common.docs.readGuide")} ↗
          </DocsLink>
        </DialogDescription>
      </DialogHeader>
      <section className="flex flex-col gap-y-2 my-4">
        <Label htmlFor="type">{t("project.newProject.type")}</Label>
        <Select name="type" value={projectType} onValueChange={setProjectType}>
          <SelectTrigger>
            <SelectValue placeholder={t("project.newProject.selectType")} />
          </SelectTrigger>
          <SelectContent>
              <SelectItem value={"example"}>
                {t("project.newProject.example")}
              </SelectItem>
              <SelectItem value={"create"}>
                {t("project.newProject.create")}
              </SelectItem>
              <SelectItem value={"inspect"}>
                {t("project.newProject.inspect")}
              </SelectItem>
              <SelectItem value={"github"}>
                {t("project.newProject.github")}
              </SelectItem>
          </SelectContent>
        </Select>
        <div className="flex flex-col gap-y-2">
          <Label htmlFor="name">{t("project.newProject.name")}</Label>
          <Input
            id="name"
            placeholder={t("project.newProject.namePlaceholder")}
            className="col-span-3"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameEdited(true);
            }}
          />
        </div>
      </section>
      {isGitHub ? (
        <div className="grid gap-4" data-wide>
          <GitHubImportPanel
            projectName={name}
            onSuggestName={(suggested) => {
              if (!nameEdited) setName(suggested);
            }}
            onDone={close}
          />
        </div>
      ) : (
        <DialogFooter className="mt-4">
          <Button onClick={handleCreateClicked}>{t("common.actions.create")}</Button>
        </DialogFooter>
      )}
    </SubmitOnEnter>
  );
}
