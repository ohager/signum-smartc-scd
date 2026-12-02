import type { DebugState, LedgerState, SimulatorEngine } from "./engine.types";
import type { Num, ScenarioFile } from "../scenario/scenario.types";

/** Deterministic in-memory engine for testing the controller + UI without the real simulator. */
export class FakeEngine implements SimulatorEngine {
  private lineCount = 1;
  private ptr = 0;
  private steps = 0;
  private finished = false;
  private block = 0;
  private scenario: ScenarioFile | null = null;
  private breakpoints = new Set<number>();
  lastCreatorId?: string;

  load(cSource: string, creatorId?: Num): void {
    this.lastCreatorId = creatorId === undefined ? undefined : String(creatorId);
    this.lineCount = Math.max(1, cSource.split("\n").length);
    this.ptr = 0;
    this.steps = 0;
    this.finished = false;
    this.block = 0;
  }
  applyScenario(scenario: ScenarioFile): void {
    this.scenario = scenario;
    this.ptr = 0;
    this.steps = 0;
    this.finished = false;
    this.block = 1;
  }
  step(): DebugState {
    if (this.ptr < this.lineCount - 1) {
      this.ptr++;
      this.steps++;
    } else {
      this.finished = true;
    }
    return this.getState();
  }
  stepInto(): DebugState {
    return this.step();
  }
  continue(): DebugState {
    while (this.ptr < this.lineCount - 1) {
      this.ptr++;
      this.steps++;
      if (this.breakpoints.has(this.ptr + 1)) return this.getState();
    }
    this.finished = true;
    return this.getState();
  }
  forgeNextBlock(): DebugState {
    this.block++;
    this.ptr = 0;
    this.finished = false;
    return this.getState();
  }
  reset(): DebugState {
    this.ptr = 0;
    this.steps = 0;
    this.finished = false;
    this.block = this.scenario ? 1 : 0;
    return this.getState();
  }
  toggleBreakpoint(sourceLine: number): void {
    if (this.breakpoints.has(sourceLine)) this.breakpoints.delete(sourceLine);
    else this.breakpoints.add(sourceLine);
  }
  blockSteps(): number {
    return 0;
  }

  getAssembly(): string {
    return "^comment line 1\nFAKE-ASM";
  }
  getLedger(): LedgerState {
    const accounts = (this.scenario?.accounts ?? []).map((a) => ({
      id: String(a.id),
      balance: String(a.balance),
      tokens: [] as { asset: string; quantity: string }[],
    }));
    // Display blocks count from 1; v3 blockheights from 0.
    const transactions = (this.scenario?.transactions ?? [])
      .filter((t) => Number(t.blockheight) + 1 <= this.block)
      .map((t) => ({
        block: Number(t.blockheight) + 1,
        txId: t.txid !== undefined ? String(t.txid) : "",
        sender: String(t.sender),
        recipient: "contract",
        amount: String(t.amount),
        ...(t.messageText ? { message: t.messageText } : {}),
      }));
    return { currentBlock: this.block, accounts, transactions };
  }
  getState(): DebugState {
    return {
      instructionPointer: this.ptr,
      currentSourceLine: this.ptr + 1,
      currentBlock: this.block,
      memory: { n: String(this.steps), acc: String(this.steps + 1) },
      registers: { A: "0", B: "0" },
      balance: "100_0000_0000",
      emittedTx: [],
      maps: [],
      status: this.finished ? "finished" : this.steps === 0 ? "ready" : "running",
      steps: this.steps,
      breakpoints: [...this.breakpoints].sort((a, b) => a - b),
    };
  }
}
