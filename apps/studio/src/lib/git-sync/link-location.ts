import type { RepoLink } from "./repo-links.ts";

type Location = Pick<RepoLink, "owner" | "repo" | "branch" | "path">;

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

/** Where a project is linked, for people: `owner/repo · branch · folder` ("/" = repo root). */
export function linkLocation({ owner, repo, branch, path }: Location): string {
  return `${owner}/${repo} · ${branch} · ${path || "/"}`;
}

/** The linked folder on github.com. */
export function linkWebUrl({ owner, repo, branch, path }: Location): string {
  const folder = path ? `/${encodePath(path)}` : "";
  return `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/tree/${encodePath(branch)}${folder}`;
}
