import type { SuiteRun } from "./suite-store";

/*
 * The Tests page starts a run by itself on first open, so the rail's Test cell is one
 * click (#47). Once the session has a result for the project, it shows that instead.
 */
export function shouldAutoRun(run: SuiteRun | undefined, testFileCount: number): boolean {
  return run === undefined && testFileCount > 0;
}
