# New Project: Import from GitHub — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an "Import from GitHub" project type to the New Project dialog that runs the existing GitHub import inside that dialog and names the project after the name field.

**Architecture:** The import steps move out of `ImportFromGitHubDialog` into a `GitHubImportPanel` component; the home page dialog and the New Project dialog both render it. `GitSync.importProject` takes an optional project name; the default name comes from one shared helper so the prefill and the service agree.

**Tech Stack:** React 19, Radix/shadcn UI, Bun test, JSON i18n (`apps/studio/src/i18n/locales/<id>/*.json`), Astro/Starlight docs.

**Spec:** `docs/superpowers/specs/2026-12-16-new-project-github-import-design.md`

## Global Constraints

- All UI text goes through `t(...)`; English in `locales/en/project.json`, then `bun run i18n:types`; the 8 other locales (de, es, fr, it, pt-BR, ru, uk, zh-CN) get translations of every new key.
- Import semantics (markers, tracked files, initialize commit, errors, token handling) do not change.
- The home page "Import from GitHub" button stays.
- No starter file is created for the GitHub type.
- Commands run from `apps/studio`. Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- **The user typed a name, then picks another folder:** their name stays; only a name the user has not edited follows the folder. (Task 3, manual check step)
- **The name field is blank or whitespace on import:** the import uses the default name (folder name, repo name for the root), it does not fail or create an unnamed folder. (Task 1 test)
- **The chosen name is already taken:** it is made unique the same way as today. (Task 1 test)
- **The Initialize path in the New Project dialog:** the initialized-and-imported project also gets the chosen name. (Task 2 wiring, Task 3 manual check)
- **Pressing Enter in the repo field inside New Project:** it loads the repo, it does not trigger the dialog's Create. (Task 3: outer `SubmitOnEnter` disabled for the GitHub type; manual check)

---

### Task 1: `importProject` accepts a project name

**Files:**
- Create: `apps/studio/src/features/git-sync/import-name.ts`
- Create: `apps/studio/src/features/git-sync/import-name.test.ts`
- Modify: `apps/studio/src/features/git-sync/sync-service.ts` (`importProject`, ~line 220)
- Test: `apps/studio/src/features/git-sync/sync-service.import.test.ts`

**Interfaces:**
- Produces: `defaultProjectName(ref: RepoRef, folder: string): string`, which returns `ref.repo` for `""` and otherwise the last path segment of `folder`.
- Produces: `GitSync.importProject(ref: RepoRef, branch: string, folder: string, name?: string)`. A `name` that is non-blank after `trim()` is the base for `uniqueName`. Otherwise the base is `defaultProjectName(ref, folder)`. The return type is unchanged.

- [ ] **Step 1: Write failing tests**

`import-name.test.ts`:
```ts
expect(defaultProjectName({ owner: "o", repo: "repo" }, "")).toBe("repo");
expect(defaultProjectName({ owner: "o", repo: "repo" }, "contracts")).toBe("contracts");
expect(defaultProjectName({ owner: "o", repo: "repo" }, "contracts/token")).toBe("token");
```
In `sync-service.import.test.ts`, add these to `describe("GitSync import")`:
- `"uses the given name for the project and makes it unique"`: create a root folder `"My Token"`, seed `{"c/.smartc-studio": marker, "c/a.smart.c": "x"}`, call `importProject(ref, "main", "c", "My Token")`, and expect the folder name `uniqueName("My Token", ["My Token"])`.
- `"falls back to the folder name for a blank name"`: call `importProject(ref, "main", "c", "   ")` and expect the folder name `"c"`.

- [ ] **Step 2: Run** `bun test src/features/git-sync/import-name.test.ts src/features/git-sync/sync-service.import.test.ts`. Expected: FAIL, because the module and the name are not handled yet.

- [ ] **Step 3: Implement** `import-name.ts`, and in `importProject` replace the inline `base` with `name?.trim() || defaultProjectName(ref, folder)`.

- [ ] **Step 4: Run** the same command. Expected: PASS, and the existing import tests stay green.

- [ ] **Step 5: Commit** `feat(studio): importProject takes an optional project name`

### Task 2: Extract `GitHubImportPanel`

**Files:**
- Create: `apps/studio/src/features/git-sync/github-import-panel.tsx`
- Modify: `apps/studio/src/features/git-sync/import-dialog.tsx`

**Interfaces:**
- Consumes: `importProject(..., name?)` and `defaultProjectName` from Task 1.
- Produces:
```ts
interface GitHubImportPanelProps {
  /** The project name to import as; blank/undefined → default name. */
  projectName?: string;
  /** Called whenever the target folder changes (import folder or init folder), with defaultProjectName for it. */
  onSuggestName?: (name: string) => void;
  /** Called after a successful import, before navigating to the project. */
  onDone: () => void;
}
export function GitHubImportPanel(props: GitHubImportPanelProps): JSX.Element
```
- `ImportFromGitHubDialog({ open, onOpenChange })` keeps its signature. It renders `Dialog > DialogContent > DialogHeader` plus `<GitHubImportPanel onDone={() => onOpenChange(false)} />`.

- [ ] **Step 1: Move** everything below `DialogHeader` from `import-dialog.tsx` into the panel: state, `lookup`, `changeBranch`, `finish`, `runImport`, `runInitialize`, the repo, branch, folder and init sections, the error, the token link and the footer buttons. State reset on close is replaced by remounting: the dialog renders the panel only while `open`. `finish` passes `projectName` to `importProject` and calls `onDone()` where it used to call `onOpenChange(false)`. Call `onSuggestName` whenever the selected `folder` or `initFolder` changes, and while `initializing` is on, report the init folder.

- [ ] **Step 2: Verify** with `bunx tsc --noEmit -p .` (expected: no errors) and `bun test src/features/git-sync`. Expected: PASS.

- [ ] **Step 3: Manual check.** Start `bun run dev`. On the home page, open "Import from GitHub", look up a repo with a marker, and import it. The behaviour and the project name are as before.

- [ ] **Step 4: Commit** `refactor(studio): GitHub import steps as a reusable panel`

### Task 3: "Import from GitHub" type in the New Project dialog

**Files:**
- Modify: `apps/studio/src/features/project/new-project-dialog.tsx`
- Modify: `apps/studio/src/i18n/locales/{en,de,es,fr,it,pt-BR,ru,uk,zh-CN}/project.json` (`newProject` block)
- Regenerate: `apps/studio/src/i18n/keys.generated.ts`
- Modify: `apps/docs/src/content/docs/guides/projects-and-files.md` and `guides/github-sync.md`, plus their counterparts under `de, es, fr, it, pt-br, ru, uk, zh-cn`

**Interfaces:**
- Consumes: `GitHubImportPanel` from Task 2.
- New i18n keys:
  - `project.newProject.github`: "Import from GitHub"
  - `project.newProject.githubDescription`: "Import a contract project from a folder of a GitHub repository and keep it in sync."

- [ ] **Step 1: Add** the English keys and run `bun run i18n:types`. Add translations of both keys to the 8 other locales.

- [ ] **Step 2: Dialog changes.**
  - `ProjectType` gains `"github"`, with a `SelectItem` after "inspect".
  - The description picks `githubDescription`, and the docs link goes to `guides/github-sync` for this type.
  - Keep a `nameEdited` flag, set by the user typing in the name field. Make the name `Input` controlled. `onSuggestName` sets the name only while `!nameEdited`.
  - When `projectType === "github"`: render `<GitHubImportPanel projectName={name} onSuggestName={…} onDone={close} />` below the name field, hide the dialog's own footer, and pass `isEnabled={false}` to the outer `SubmitOnEnter`. `handleCreateClicked` returns early for this type.
  - Widen `DialogContent` for this type (`sm:max-w-lg`) so the folder list fits.

- [ ] **Step 3: Run** `bun test src/i18n` and `bunx tsc --noEmit -p .`. Expected: PASS and no errors.

- [ ] **Step 4: Manual check** with `bun run dev`. Open the sidebar "+", choose "Import from GitHub", type a repo and press Enter: the repo loads and no project is created.
  - The name is prefilled with the folder name. Switching folders updates it.
  - Type your own name, then switch folders: the name stays.
  - Import: the project appears under your name with the repo's `.smart.c`, the starter is absent, and the link badge shows.
  - Repeat with the initialize path on a test repo.
  - The home page button still works.

- [ ] **Step 5: Docs.**
  - `projects-and-files.md`: add a table row "**Import from GitHub** | A project from a folder of a GitHub repo, linked for pull and push — see [GitHub sync](/guides/github-sync/)".
  - `github-sync.md` "## Import": add a sentence that the same import is also a project type in **New Project**, where the name field sets the project's name (it defaults to the folder name).
  - Make the same edits in each translated guide.

- [ ] **Step 6: Commit** `feat(studio): import from GitHub in the New Project dialog`
