import type { ToolArgs } from "@smartc-studio/assistant-protocol";
import { contractOfProject } from "@/features/project/contract";
import type { DebugStatus, EmittedTx, LedgerState, MapEntry, SimulatorEngine } from "@/features/simulator/engine/engine.types";
import { parseScenario } from "@/features/simulator/scenario/scenario-io";
import { injectInitializers, injectedLineCount } from "@/features/simulator/scenario/scenario-v3";
import type { CompileError } from "./build-tools";
import { AssistantFailure } from "./errors";
import { resolveWorkspacePath, type WorkspaceFs } from "./paths";
import { checkScenarioText, isScenarioName } from "./scenario-check";

export const MAX_MEMORY_VARS = 200;
export const MAX_LEDGER_TXS = 200;
export const MAX_MAP_ENTRIES = 200;
export const MAX_REPORTED_BLOCKS = 200;
export const MAX_EMITTED_TXS = 50;
/* A far-off block (a timelock) is fine; a typo like block 100000000 must not hang the tab. */
export const MAX_RUN_BLOCKS = 1000;
/* About five blocks at the simulator's per-block limit: enough for real contracts, bounded for loops. */
export const MAX_TOTAL_STEPS = 5_000_000;
const DEFAULT_EXTRA_BLOCKS = 1;
const DEFAULT_BLOCK_STEP_LIMIT = 1_000_000;

export interface ScenarioToolDeps {
  fs: WorkspaceFs;
  /* A fresh engine per run, so a run never shares state with the debugger. */
  createEngine: () => SimulatorEngine;
  compile: (source: string) => CompileError[] | null;
  /** The engine's per-block step limit; reaching it means the contract loops. */
  blockStepLimit?: number;
}

export interface ScenarioBlock {
  block: number;
  status: DebugStatus;
  error?: string;
  balance: string;
  steps: number;
  emittedTx: EmittedTx[];
}

export type RunScenarioResult =
  | {
      ok: true;
      blocks: ScenarioBlock[];
      final: { memory: Record<string, string>; maps: MapEntry[]; balance: string };
      ledger: LedgerState;
      truncated: boolean;
    }
  | { ok: false; errors: CompileError[] };

async function textOf(fs: WorkspaceFs, fileId: string): Promise<string> {
  const { content } = await fs.loadFile<unknown>(fileId);
  return typeof content === "string" ? content : JSON.stringify(content);
}

export function createScenarioTools(deps: ScenarioToolDeps) {
  const { fs } = deps;
  return {
    async run_scenario(args: ToolArgs<"run_scenario">): Promise<{ result: RunScenarioResult }> {
      const { projectId, name, fileId } = resolveWorkspacePath(fs, args.path, "read");
      if (!isScenarioName(name)) {
        throw new AssistantFailure("path_not_allowed", `"${name}" is not a scenario.`, "Pass a .scenario.json file.");
      }
      if (!fileId) throw new AssistantFailure("file_not_found", `No file at ${args.path}.`);

      const text = await textOf(fs, fileId);
      const issues = checkScenarioText(text);
      if (issues.length > 0) throw new AssistantFailure("invalid_content", `${args.path}: ${issues.join("; ")}`, "Fix the scenario with write_file or edit_file, then run it again.");
      // v2 comes back upgraded to v3 (#49).
      const scenario = parseScenario(text);

      const contract = contractOfProject(fs.listFilesRecursive(projectId))?.contract;
      if (!contract) {
        throw new AssistantFailure("file_not_found", "This project has no contract to run the scenario against.", "Write a .smart.c contract into the project first.");
      }
      const source = await textOf(fs, contract.id);
      // Compiled as the simulator will run it: with the scenario's initializers, error lines in the user's file.
      const offset = injectedLineCount(scenario.initializers);
      const errors = deps.compile(injectInitializers(source, scenario.initializers))?.map((e) => ({ ...e, line: Math.max(1, e.line - offset) })) ?? null;
      if (errors) return { result: { ok: false, errors } };

      const engine = deps.createEngine();
      engine.load(source, scenario.creator);
      engine.applyScenario(scenario);

      // applyScenario has already forged block 1; each later block is forged after the previous one ran.
      // Reported blocks count from 1; blockheight from 0 (block 1 = blockheight 0).
      const lastTxBlock = scenario.transactions.reduce((max, tx) => Math.max(max, Number(tx.blockheight) + 1), 1);
      const wanted = lastTxBlock + (args.extraBlocks ?? DEFAULT_EXTRA_BLOCKS);
      const lastBlock = Math.min(wanted, MAX_RUN_BLOCKS);
      const blockLimit = deps.blockStepLimit ?? DEFAULT_BLOCK_STEP_LIMIT;
      let truncated = wanted > lastBlock;
      let totalSteps = 0;
      const blocks: ScenarioBlock[] = [];
      for (let block = 1; block <= lastBlock; block++) {
        if (block > 1) engine.forgeNextBlock();
        const s = engine.continue();
        const steps = engine.blockSteps();
        totalSteps += steps;
        const entry: ScenarioBlock = { block, status: s.status, balance: s.balance, steps, emittedTx: s.emittedTx.slice(0, MAX_EMITTED_TXS) };
        if (s.emittedTx.length > MAX_EMITTED_TXS) truncated = true;
        if (s.error) entry.error = s.error;
        if (steps >= blockLimit) {
          entry.status = "error";
          entry.error = `The contract hit the per-block step limit (${blockLimit} steps); it probably loops forever.`;
        } else if (totalSteps > MAX_TOTAL_STEPS) {
          entry.status = "error";
          entry.error = `The run exceeded the step limit of ${MAX_TOTAL_STEPS} steps in total.`;
        }
        if (blocks.length < MAX_REPORTED_BLOCKS) blocks.push(entry);
        else truncated = true;
        if (entry.status === "error") break;
      }

      const end = engine.getState();
      const vars = Object.entries(end.memory);
      const ledger = engine.getLedger();
      truncated ||= vars.length > MAX_MEMORY_VARS || end.maps.length > MAX_MAP_ENTRIES || ledger.transactions.length > MAX_LEDGER_TXS;
      return {
        result: {
          ok: true,
          blocks,
          final: { memory: Object.fromEntries(vars.slice(0, MAX_MEMORY_VARS)), maps: end.maps.slice(0, MAX_MAP_ENTRIES), balance: end.balance },
          ledger: { ...ledger, transactions: ledger.transactions.slice(0, MAX_LEDGER_TXS) },
          truncated,
        },
      };
    },
  };
}
