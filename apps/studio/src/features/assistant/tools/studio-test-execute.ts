import { FileSystem } from "@/lib/file-system";
import { jotaiStore } from "@/stores/jotai-store";
import { latestRunAtom } from "@/features/testbed/test-trace-store";
import { runInStudio } from "@/features/testbed/studio-run";
import { recordTestVerdicts } from "@/features/testbed/test-verdicts";
import type { TestToolDeps } from "./test-tools";

/*
 * The app-side wiring of `run_tests` (connected in Task 16). Kept out of
 * test-tools.ts because it pulls in Monaco and the jotai store, neither of which
 * loads under `bun test`; like `createWorkerTransport` it is a thin wrapper
 * over browser APIs and is not unit-tested.
 */

/** The real `execute`: the editor's pipeline, publishing its result for an open test editor to show. */
export function createStudioTestExecute(): TestToolDeps["execute"] {
  return async (projectFolderId, options) => {
    // The run's start, fixed once: a refreshed stamp would let a streaming agent
    // run mask a newer run the user started in an open editor.
    const at = Date.now();
    return runInStudio(projectFolderId, options, (next) => {
      // Published while it runs so the panel fills live, like a run the user started.
      jotaiStore.set(latestRunAtom, {
        projectFolderId,
        entryPaths: options.entryPath ? [options.entryPath] : [],
        state: next,
        at,
        source: "assistant",
      });
    });
  };
}

/** The real `recordVerdicts`: the same writer the test editor uses. */
export function createStudioRecordVerdicts(): TestToolDeps["recordVerdicts"] {
  return (projectId, state, entryPaths) => recordTestVerdicts(FileSystem.getInstance(), projectId, state, entryPaths);
}
