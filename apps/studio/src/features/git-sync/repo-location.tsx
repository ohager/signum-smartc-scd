import { linkLocation } from "@/lib/git-sync/link-location";
import { useRepoLink } from "./git-sync-context";

/** The GitHub repo, branch and folder a project is linked to; renders nothing when unlinked. */
export function RepoLocation({ projectId, className = "" }: { projectId: string; className?: string }) {
  const link = useRepoLink(projectId);
  if (!link) return null;
  const location = linkLocation(link);
  return (
    <p title={location} className={`truncate font-mono text-[11px] text-muted-foreground ${className}`}>
      {location}
    </p>
  );
}
