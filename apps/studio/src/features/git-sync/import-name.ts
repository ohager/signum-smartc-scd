import type { RepoRef } from "@/lib/git-sync/provider";

/** The name an imported project gets unless the user picks one: the folder's own name, or the repo's for the root. */
export const defaultProjectName = (ref: RepoRef, folder: string): string =>
  folder === "" ? ref.repo : folder.slice(folder.lastIndexOf("/") + 1);
