# New Project: Import from GitHub — Design

**Date:** 2026-12-16
**Status:** Approved

## Intent

Creating a project should have one entry point, with GitHub on a par with the other
project types. Today "Import from GitHub" only sits on the home page hero
(`features/git-sync/import-dialog.tsx`); the "New Project" dialog (sidebar "+", hero) only
offers Example, Create and Inspect. Users who start there create a project with a starter
`.smart.c`, link it, and the repo's contract is then skipped (only one `.smart.c` per
project folder is taken).

## Goals

- A fourth project type **"Import from GitHub"** in the New Project dialog.
- Choosing it shows the import steps inside the same dialog: repo, load, branch, folder
  (or initialize a folder), import.
- The name field stays visible; after a folder is chosen it is prefilled with the folder's
  name (repo name for the root) and stays editable. The imported project gets that name
  (made unique among existing projects, as today).
- No starter file is created for this type.
- The home page "Import from GitHub" button stays and uses the same import component.

## Non-goals

- No change to the link-then-pull path (a starter `.smart.c` in a linked project still
  makes the repo's contract be skipped).
- No change to import semantics (markers, tracked files, initialize commit, errors).

## Approaches

- **A. Shared import component inside the New Project dialog (picked).** Extract the
  import steps from `ImportFromGitHubDialog` into a component used both by that dialog
  and by the New Project dialog for the GitHub type. One dialog, name is honoured.
- B. Selecting the type closes New Project and opens the existing import dialog. Cheap,
  but stacks dialogs and ignores the chosen name.
- C. Fold the home "Import from GitHub" button into New Project. Beyond the request.

## Design

- `features/git-sync/`: extract the body of `ImportFromGitHubDialog` (state, lookup,
  branch, folder/init, error, token link, action buttons) into a reusable component.
  It reports the chosen folder (for the name prefill) and accepts an optional project
  name. `ImportFromGitHubDialog` becomes a thin `Dialog` wrapper around it.
- `SyncService.importProject(ref, branch, folder, name?)`: when `name` is given it is the
  base for `uniqueName` instead of the folder/repo name. Same for the initialize path
  (`finish`).
- `new-project-dialog.tsx`: new `ProjectType` `"github"`; when selected, render the shared
  import component below the type and name fields; the footer's Create button is replaced
  by the component's own actions. Name prefill only overwrites the field while the user
  has not typed in it.
- i18n: new keys (type label, description) in `en` and the 9 locales.
- Docs: `guides/github-sync` (and `guides/projects-and-files` if it lists types) mention
  the new entry point, in all locales.

## Left to the builder

Exact component split and prop names; how the dialog width adapts to the import steps.
Tests: `importProject` with a custom name; existing import tests keep passing.
