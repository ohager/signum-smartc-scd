import { loader } from "@monaco-editor/react";
import type * as Monaco from "monaco-editor";
import { FileSystem } from "@/lib/file-system";
import { jotaiStore } from "@/stores/jotai-store";
import { executeTestRun, type ExecuteTestRunOptions } from "./execute-test-run";
import { transpileAll } from "./transpile";
import { createWorkerTransport } from "./runner-client";
import { detectWrapperOffset } from "./source-position";
import type { RunState } from "./test-run-model";
import { recordTestVerdicts } from "./test-verdicts";
import { createSuiteRunner } from "./suite/suite-store";

/*
 * The test pipeline wired to the browser: Monaco's TypeScript worker for transpiling
 * and a runner worker. Shared by the assistant's `run_tests` and the Tests page (#47).
 * A thin wrapper over browser APIs, like `createWorkerTransport`, so not unit-tested.
 */
export async function runInStudio(
  projectFolderId: string,
  options: ExecuteTestRunOptions,
  onState: (state: RunState) => void,
): Promise<RunState> {
  // No test editor may have been opened yet, so Monaco is loaded on demand.
  const monaco = (await loader.init()) as unknown as typeof Monaco;
  return executeTestRun(
    {
      fs: FileSystem.getInstance(),
      transpile: (files) => transpileAll(monaco, files),
      transport: createWorkerTransport(),
      resolveWrapperOffset: detectWrapperOffset,
    },
    projectFolderId,
    options,
    onState,
  );
}

/** The app's suite runner: runs every test file of a project for the Tests page. */
export const suiteRunner = createSuiteRunner({
  store: jotaiStore,
  execute: runInStudio,
  recordVerdicts: (projectId, state) => recordTestVerdicts(FileSystem.getInstance(), projectId, state, []),
  now: Date.now,
});
