import { useEffect, useState } from "react";
import { useFileSystem } from "@/hooks/use-file-system.ts";
import { contractOfProject } from "@/features/project/contract";

/**
 * The text of the project's contract, re-read whenever a file changes, so method names in
 * the scenario table follow edits to the contract. The file system is not reactive;
 * this subscribes like `useProjectFacts` does.
 */
export function useContractSource(projectId: string | null): string | null {
  const fs = useFileSystem();
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) {
      setSource(null);
      return;
    }
    let alive = true;
    let generation = 0;
    const load = async () => {
      const mine = ++generation;
      let next: string | null = null;
      try {
        const contract = contractOfProject(fs.listFilesRecursive(projectId))?.contract;
        if (contract) {
          const { content } = await fs.loadFile<unknown>(contract.id);
          next = typeof content === "string" ? content : null;
        }
      } catch {
        next = null; // the project went away or is mid-change
      }
      // Only the latest load answers: an older one finishing late must not win.
      if (alive && mine === generation) setSource(next);
    };
    const refresh = () => void load();
    refresh();
    fs.addEventListener("file:*", refresh);
    fs.addEventListener("fs:reloaded", refresh);
    return () => {
      alive = false;
      fs.removeEventListener("file:*", refresh);
      fs.removeEventListener("fs:reloaded", refresh);
    };
  }, [fs, projectId]);

  return source;
}
