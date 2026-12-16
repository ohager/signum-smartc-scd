import { SimNode, Constants, type CONTRACT } from "smartc-signum-simulator";
import type { DebugState, DebugStatus, EmittedTx, MapEntry, LedgerAccount, LedgerState, LedgerTx, SimulatorEngine } from "./engine.types";
import type { Num, ScenarioFile } from "../scenario/scenario.types";
import { DEFAULT_CONTRACT_ID, injectInitializers, injectedLineCount, normalizeId, resolveContractId } from "../scenario/scenario-v3";

type ContractDump = ReturnType<CONTRACT["dumpContractData"]>;

/** The simulator's per-block step limit; a contract that reaches it is frozen until the next block. */
export const BLOCK_STEP_LIMIT = Number(Constants.maxStepsEachBlock);

/** Real engine adapter driving deleterium's `smartc-signum-simulator` (SimNode). */
export class ScSimulatorEngine implements SimulatorEngine {
  private node: SimNode | null = null;
  private contractId: bigint | null = null;
  private cSource = "";
  private creatorId: bigint = Constants.creatorID;
  private scenario: ScenarioFile | null = null;
  private steps = 0;
  private idToName = new Map<bigint, string>();
  private breakpointLines = new Set<number>(); // the user's lines
  /* Lines injected above the user's source (initializers); the simulator only knows the injected text. */
  private lineOffset = 0;

  /*
   * Only remembers the contract: it is compiled when the scenario arrives, because the
   * scenario decides its id and initializers (#49). A contract using TESTBED_ values does
   * not even compile without them.
   */
  load(cSource: string, creatorId?: Num): void {
    this.cSource = cSource;
    this.creatorId = creatorId !== undefined && creatorId !== "" ? this.idFor(creatorId) : Constants.creatorID;
    this.node = null;
    this.scenario = null;
  }

  /* The scenario decides where the contract lives and its initializers (#49), so the node is rebuilt. */
  applyScenario(scenario: ScenarioFile): void {
    this.scenario = scenario;
    this.init();
  }

  private init(): void {
    this.node = new SimNode();
    const id = BigInt((this.scenario && resolveContractId(this.scenario)) ?? DEFAULT_CONTRACT_ID);
    const source = injectInitializers(this.cSource, this.scenario?.initializers);
    this.lineOffset = injectedLineCount(this.scenario?.initializers);
    let contract;
    try {
      contract = this.node.loadSmartContract(source, this.creatorId, id);
    } catch (e) {
      throw this.userLines(e);
    }
    this.contractId = contract ? contract.contract : null;
    if (this.contractId !== null) this.idToName.set(this.contractId, "contract");
    this.idToName.set(0n, "fees");
    this.steps = 0;
    if (this.scenario) this.submitScenario();
    for (const line of this.breakpointLines) this.node.Simulator.toggleBreakpoint(line + this.lineOffset);
  }

  /* A simulator source line → the user's line; null for the injected lines above it. */
  private toUserLine(line: unknown): number | null {
    if (line === null || line === undefined) return null;
    const user = Number(line) - this.lineOffset;
    return user >= 1 ? user : null;
  }

  /* Compile errors name lines of the injected text; rewrite them to the user's lines. */
  private userLines(e: unknown): Error {
    const message = e instanceof Error ? e.message : String(e);
    if (this.lineOffset === 0) return e instanceof Error ? e : new Error(message);
    return new Error(message.replace(/At line: (\d+)/g, (_m, n: string) => `At line: ${Math.max(1, Number(n) - this.lineOffset)}`));
  }

  /* Any v3 number form (string with _ / 0x / trailing n, or a JSON number) as a bigint. */
  private idFor(value: Num): bigint {
    return BigInt(normalizeId(value));
  }

  private nameFor(id: bigint): string {
    return this.idToName.get(id) ?? String(id);
  }

  private submitScenario(): void {
    if (!this.node || !this.scenario || this.contractId === null) return;
    // Pre-fund declared accounts before any tx is processed (else senders go negative).
    // An entry without a balance only names an account (#50): nothing to pre-fund.
    for (const acc of this.scenario.accounts ?? []) {
      if (acc.balance === undefined) continue;
      this.node.Blockchain.addBalanceTo(this.idFor(acc.id), this.idFor(acc.balance));
    }
    // v3 transactions are the simulator's own format: handed over as they are, the same
    // list a test passes to SimulatorTestbed.runScenario. One forgeBlock() then
    // activates the contract (transactions at blockheight 0 land in block 1).
    this.node.setScenario(JSON.stringify(this.scenario.transactions));
    this.node.forgeBlock();
    // #61: the simulator treats blockheight 0 as "no blockheight" and re-stamps such a
    // transaction with the current block on every later forge, moving its amount again
    // (its duplicate check comes after the balances). They were delivered just now.
    this.node.scenarioTransactions = this.node.scenarioTransactions.filter((tx) => Number(tx.blockheight ?? 0) !== 0);
  }

  step(): DebugState {
    this.currentContract()?.step();
    this.steps++;
    return this.getState();
  }

  stepInto(): DebugState {
    this.node?.Simulator.stepIntoSlotContract();
    this.steps++;
    return this.getState();
  }

  continue(): DebugState {
    this.node?.Simulator.runSlotContract();
    return this.getState();
  }

  forgeNextBlock(): DebugState {
    this.node?.forgeBlock();
    return this.getState();
  }

  getLedger(): LedgerState {
    const bc = this.node?.Blockchain;
    if (!bc) return { currentBlock: 0, accounts: [], transactions: [] };
    const accounts: LedgerAccount[] = bc.accounts.map((a) => ({
      id: this.nameFor(a.id),
      balance: String(a.balance),
      tokens: (a.tokens ?? []).map((t) => ({ asset: String(t.asset), quantity: String(t.quantity) })),
    }));
    const transactions: LedgerTx[] = bc.transactions.map((t) => ({
      block: t.blockheight + 1,
      txId: String(t.txid),
      sender: this.nameFor(t.sender),
      recipient: this.nameFor(t.recipient),
      amount: String(t.amount),
      ...(t.messageText ? { message: t.messageText } : {}),
    }));
    return { currentBlock: bc.getCurrentBlock(), accounts, transactions };
  }

  toggleBreakpoint(sourceLine: number): void {
    if (!this.node) return;
    const result = this.node.Simulator.toggleBreakpoint(sourceLine + this.lineOffset);
    const r = typeof result === "string" ? result.toUpperCase() : "";
    if (r.includes("ADDED")) this.breakpointLines.add(sourceLine);
    else if (r.includes("REMOVED")) this.breakpointLines.delete(sourceLine);
    // an error like "Line N is not an instruction" leaves the set unchanged
  }

  reset(): DebugState {
    this.init();
    return this.getState();
  }

  /* `continue()` does not count steps; the execution fee of the current block does. */
  blockSteps(): number {
    const d = this.dump();
    return d ? Number(d.executionFee / Constants.stepfee) : 0;
  }

  getAssembly(): string {
    return (this.dump()?.asmCodeArr ?? []).join("\n");
  }

  getState(): DebugState {
    const d = this.dump();
    if (!d) {
      return {
        instructionPointer: 0,
        currentSourceLine: null,
        currentBlock: this.node ? this.node.Blockchain.getCurrentBlock() : 0,
        memory: {},
        maps: [],
        registers: {},
        balance: "0",
        emittedTx: [],
        status: "ready",
        steps: this.steps,
        breakpoints: [...this.breakpointLines].sort((a, b) => a - b),
        error: undefined,
      };
    }
    const currentSourceLine = Array.isArray(d.cToAsmMap) ? (d.cToAsmMap[d.instructionPointer] ?? null) : null;
    const memory: Record<string, string> = {};
    for (const m of d.Memory ?? []) memory[m.varName] = String(m.value);
    // The contract's working copy: it holds writes from the running block,
    // which reach the chain only when the block ends.
    const maps: MapEntry[] = (d.map ?? []).map((m) => ({ k1: String(m.k1), k2: String(m.k2), value: String(m.value) }));
    const registers: Record<string, string> = {};
    (d.A ?? []).forEach((v, i) => (registers[`A${i + 1}`] = String(v)));
    (d.B ?? []).forEach((v, i) => (registers[`B${i + 1}`] = String(v)));
    const emittedTx: EmittedTx[] = (d.enqueuedTX ?? []).map((tx) => ({
      recipient: String(tx.recipient),
      amount: String(tx.amount),
      message: tx.messageText,
    }));
    const dump = d as any;
    // A fault surfaces as `dead` + `exception`. `ERR` is only the address of
    // the contract's `catch` handler, set as soon as one exists — not an error.
    const error = dump.exception || undefined;
    return {
      instructionPointer: d.instructionPointer,
      currentSourceLine: this.toUserLine(currentSourceLine),
      currentBlock: this.node ? this.node.Blockchain.getCurrentBlock() : 0,
      memory,
      maps,
      registers,
      balance: String(d.balance),
      emittedTx,
      status: this.statusOf(d),
      steps: this.steps,
      breakpoints: [...this.breakpointLines].sort((a, b) => a - b),
      error,
    };
  }

  private statusOf(d: ContractDump): DebugStatus {
    if (d.dead) return "error";
    if (d.finished) return "finished";
    if (d.frozen || d.stopped) return "stopped";
    if (d.running) return "running";
    return "ready";
  }

  private currentContract(): CONTRACT | undefined {
    return this.node?.Simulator.getCurrentSlotContract();
  }

  private dump(): ContractDump | null {
    const c = this.currentContract();
    return c ? c.dumpContractData() : null;
  }
}
