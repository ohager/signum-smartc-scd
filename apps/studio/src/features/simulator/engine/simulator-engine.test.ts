import { describe, it, expect } from "bun:test";
import { ScSimulatorEngine } from "./simulator-engine";
import { defaultScenario } from "../scenario/scenario-io";
import { upgradeScenario } from "../scenario/scenario-v3";
import type { ScenarioFile } from "../scenario/scenario.types";

const CONTRACT =
  "#pragma maxAuxVars 2\nlong n, acc;\nvoid main() { n = 3; acc = n + 1; }";

describe("ScSimulatorEngine (real smartc-signum-simulator)", () => {
  it("loads C, applies scenario, and steps with advancing state", () => {
    const e = new ScSimulatorEngine();
    e.load(CONTRACT);
    e.applyScenario(defaultScenario());
    const before = e.getState();
    const after = e.step();
    expect(after.steps).toBe(before.steps + 1);
    expect(typeof after.instructionPointer).toBe("number");
  });

  it("exposes contract variable 'n' = 3 after running", () => {
    const e = new ScSimulatorEngine();
    e.load(CONTRACT);
    e.applyScenario(defaultScenario());
    for (let i = 0; i < 50 && e.getState().status !== "finished"; i++)
      e.stepInto();
    const s = e.getState();
    expect(Object.keys(s.memory)).toContain("n");
    expect(s.memory.n).toBe("3");
  });

  it("reaches a terminal status", () => {
    const e = new ScSimulatorEngine();
    e.load(CONTRACT);
    e.applyScenario(defaultScenario());
    let s = e.getState();
    for (
      let i = 0;
      i < 200 && !["finished", "stopped", "error"].includes(s.status);
      i++
    )
      s = e.stepInto();
    expect(["finished", "stopped", "error"]).toContain(s.status);
  });

  it("exposes the contract's map entries", () => {
    const e = new ScSimulatorEngine();
    e.load("#pragma maxAuxVars 3\nvoid main() { setMapValue(2, 7, 99); setMapValue(1, 1001, 42); }");
    e.applyScenario(defaultScenario());
    expect(e.getState().maps).toEqual([]);
    let s = e.getState();
    for (let i = 0; i < 300 && !["finished", "stopped", "error"].includes(s.status); i++) s = e.stepInto();
    expect(s.maps).toContainEqual({ k1: "2", k2: "7", value: "99" });
    expect(s.maps).toContainEqual({ k1: "1", k2: "1001", value: "42" });
  });

  it("does not mistake a catch handler for an error", () => {
    // `void catch()` sets the contract's error-handler address (the simulator's
    // ERR field). That is the recovery the linter asks for, not a fault.
    const e = new ScSimulatorEngine();
    e.load("#pragma maxAuxVars 2\nlong n;\nvoid main() { n = 3; }\nvoid catch() { n = 0; }");
    e.applyScenario(defaultScenario());
    let s = e.getState();
    for (let i = 0; i < 200 && !["finished", "stopped", "error"].includes(s.status); i++)
      s = e.stepInto();
    expect(s.error).toBeUndefined();
    expect(s.status).not.toBe("error");
    expect(s.memory.n).toBe("3");
  });

  it("still reports a real fault as an error", () => {
    const e = new ScSimulatorEngine();
    e.load("#pragma optimizationLevel 0\n#pragma maxAuxVars 2\nlong a, b, c;\nvoid main() { c = 0; b = 7; a = b / c; }");
    e.applyScenario(defaultScenario());
    let s = e.getState();
    for (let i = 0; i < 200 && !["finished", "stopped", "error"].includes(s.status); i++)
      s = e.stepInto();
    expect(s.status).toBe("error");
    expect(s.error).toBe("Division by zero");
  });

  const MULTILINE = [
    "#pragma maxAuxVars 2",
    "long n, acc;",
    "void main() {",
    "  n = 3;",
    "  acc = n + 1;",
    "}",
  ].join("\n");
  const BP_LINE = 5;

  it("toggleBreakpoint records the line in state", () => {
    const e = new ScSimulatorEngine();
    e.load(MULTILINE);
    e.applyScenario(defaultScenario());
    e.toggleBreakpoint(BP_LINE);
    expect(e.getState().breakpoints).toContain(BP_LINE);
  });

  it("continue stops at a breakpoint", () => {
    const e = new ScSimulatorEngine();
    e.load(MULTILINE);
    e.applyScenario(defaultScenario());
    e.toggleBreakpoint(BP_LINE);
    const s = e.continue();
    expect(s.currentSourceLine).toBe(BP_LINE);
    // Still mid-round, so the session may go on stepping.
    expect(s.status).toBe("running");
  });

  /**
   * A contract whose code sits at the top level runs its round and leaves the
   * instruction pointer back on its first line. A breakpoint there is matched
   * by the very run that finishes, so the state reads as a stop on that line
   * while the contract is in fact done for this block.
   *
   * The engine is right about all of it. This pins the shape because the
   * toolbar has to tell the two situations apart, and `currentSourceLine`
   * cannot: only `status` can. See `ui/transport.ts`.
   */
  const TOP_LEVEL = [
    "#pragma maxAuxVars 2",
    "long n, acc;",
    "n = 3;",
    "acc = n + 1;",
  ].join("\n");

  it("ends the round even when a breakpoint sits on the line it returns to", () => {
    const e = new ScSimulatorEngine();
    e.load(TOP_LEVEL);
    e.applyScenario(defaultScenario());
    const entryLine = e.getState().currentSourceLine!;
    e.toggleBreakpoint(entryLine);

    const s = e.continue();

    // Looks like a stop on the breakpoint …
    expect(s.currentSourceLine).toBe(entryLine);
    // … and is not one.
    expect(s.status).toBe("finished");
  });
});

describe("ScSimulatorEngine — block + ledger", () => {
  const C =
    "#pragma maxAuxVars 2\nlong n, acc;\nvoid main() { n = 3; acc = n + 1; }";

  it("reports currentBlock 1 after applying a scenario", () => {
    const e = new ScSimulatorEngine();
    e.load(C);
    e.applyScenario(defaultScenario());
    expect(e.getState().currentBlock).toBe(1);
  });

  it("forgeNextBlock advances currentBlock", () => {
    const e = new ScSimulatorEngine();
    e.load(C);
    e.applyScenario(defaultScenario());
    expect(e.forgeNextBlock().currentBlock).toBe(2);
  });

  it("getLedger lists the contract account and the activation tx", () => {
    const e = new ScSimulatorEngine();
    e.load(C);
    e.applyScenario(defaultScenario());
    const l = e.getLedger();
    expect(l.currentBlock).toBe(1);
    expect(l.accounts.some((a) => a.id === "contract")).toBe(true);
    expect(l.transactions.length).toBeGreaterThan(0);
  });
});

describe("ScSimulatorEngine — scenario application", () => {
  const C =
    "#pragma maxAuxVars 2\nlong n, acc;\nvoid main() { n = 3; acc = n + 1; }";

  it("pre-funds a sender so its balance is not negative after activation", () => {
    const e = new ScSimulatorEngine();
    e.load(C);
    e.applyScenario(upgradeScenario({
      version: 2,
      creator: "555",
      accounts: [{ id: "1001", balance: "100_0000_0000" }],
      transactions: [{ block: 1, sender: "1001", amount: "5_0000_0000" }],
    }));
    const alice = e.getLedger().accounts.find((a) => a.id === "1001");
    expect(alice).toBeDefined();
    expect(BigInt(alice!.balance)).toBe(9500000000n); // 100e8 - 5e8, not negative
  });

  it("skips pre-funding for an account that only has a label (#50)", () => {
    const e = new ScSimulatorEngine();
    e.load(C);
    e.applyScenario({
      version: 3,
      accounts: [{ id: "1001", balance: "100_0000_0000" }, { id: "700", label: "partner" }],
      transactions: [{ blockheight: 0, sender: "1001", recipient: "999", amount: "5_0000_0000" }],
    });
    const alice = e.getLedger().accounts.find((a) => a.id === "1001");
    expect(BigInt(alice!.balance)).toBe(9500000000n);
  });

  it("delivers a transaction scheduled for a later block only after forging to it", () => {
    const e = new ScSimulatorEngine();
    e.load(C);
    e.applyScenario(upgradeScenario({
      version: 2,
      creator: "555",
      accounts: [{ id: "1001", balance: "100_0000_0000" }],
      transactions: [
        { block: 1, sender: "1001", amount: "5_0000_0000" },
        { block: 3, sender: "1001", amount: "1_0000_0000", message: "later" },
      ],
    }));
    expect(e.getLedger().transactions.some((t) => t.block === 3)).toBe(false);
    e.forgeNextBlock(); // -> block 2
    e.forgeNextBlock(); // -> block 3, delivers the block-3 tx
    expect(e.getLedger().transactions.some((t) => t.block === 3)).toBe(true);
  });

  it("accepts a numeric creator and honours a self-defined txId in the ledger", () => {
    const e = new ScSimulatorEngine();
    e.load(C, "555");
    e.applyScenario(upgradeScenario({
      version: 2,
      creator: "555",
      accounts: [{ id: "1001", balance: "100_0000_0000" }],
      transactions: [
        { block: 1, sender: "1001", amount: "5_0000_0000", txId: "1234567890" },
      ],
    }));
    expect(
      e.getLedger().transactions.some((t) => t.txId === "1234567890"),
    ).toBe(true);
  });
});

describe("ScSimulatorEngine — scenario v3 (#49)", () => {
  const tx = (over: Record<string, unknown> = {}) => ({ blockheight: 0, sender: "1001", recipient: "1", amount: "5_0000_0000", ...over });
  const v3 = (over: Partial<ScenarioFile>): ScenarioFile => ({ version: 3, accounts: [{ id: "1001", balance: "100_0000_0000" }], transactions: [tx()], ...over });
  const run = (e: ScSimulatorEngine) => {
    let s = e.getState();
    for (let i = 0; i < 500 && !["finished", "stopped", "error"].includes(s.status); i++) s = e.stepInto();
    return s;
  };

  it("loads the contract at the scenario's recipient", () => {
    const e = new ScSimulatorEngine();
    e.load("#pragma maxAuxVars 2\nlong n;\nvoid main() { n = 1; }");
    e.applyScenario(v3({}));
    expect(e.getLedger().transactions[0]!.recipient).toBe("contract");
  });

  it("applies initializers", () => {
    const e = new ScSimulatorEngine();
    e.load("#pragma maxAuxVars 2\nlong owner;\nvoid main() { owner = TESTBED_owner; }");
    e.applyScenario(v3({ initializers: { owner: 600 } }));
    expect(run(e).memory.owner).toBe("600");
    const big = new ScSimulatorEngine();
    big.load("#pragma maxAuxVars 2\nlong owner;\nvoid main() { owner = TESTBED_owner; }");
    big.applyScenario(v3({ initializers: { owner: "9007199254740993n" } }));
    expect(run(big).memory.owner).toBe("9007199254740993");
  });

  it("passes messageArr through", () => {
    const e = new ScSimulatorEngine();
    e.load(
      "#pragma maxAuxVars 3\nlong msg[4];\nlong first;\nvoid main() { long t; while ((t = getNextTx()) != 0) { readMessage(t, 0, msg); first = msg[0]; } }",
    );
    e.applyScenario(v3({ transactions: [tx({ messageArr: ["42"] })] }));
    expect(run(e).memory.first).toBe("42");
  });
});

describe("ScSimulatorEngine — injected initializers keep the user's lines (review)", () => {
  const SRC = ["#pragma maxAuxVars 2", "long owner, n;", "void main() {", "  owner = TESTBED_owner;", "  n = owner + 1;", "}"].join("\n");
  const scenario = (initializers?: Record<string, string | number>): ScenarioFile => ({
    version: 3,
    ...(initializers ? { initializers } : {}),
    transactions: [{ blockheight: 0, sender: "1001", recipient: "999", amount: "5_0000_0000" }],
  });
  const lines = (e: ScSimulatorEngine) => {
    const seen: number[] = [];
    let s = e.getState();
    for (let i = 0; i < 200 && !["finished", "stopped", "error"].includes(s.status); i++) {
      s = e.step();
      if (s.currentSourceLine !== null && seen.at(-1) !== s.currentSourceLine) seen.push(s.currentSourceLine);
    }
    return seen;
  };

  it("reports the same source lines as without injection", () => {
    const plain = new ScSimulatorEngine();
    plain.load(SRC.replace("TESTBED_owner", "600"));
    plain.applyScenario(scenario());
    const injected = new ScSimulatorEngine();
    injected.load(SRC);
    injected.applyScenario(scenario({ owner: 600 }));
    const expected = lines(plain);
    expect(expected.length).toBeGreaterThan(0);
    expect(lines(injected)).toEqual(expected);
  });

  it("puts a breakpoint on the user's line and stops there", () => {
    const e = new ScSimulatorEngine();
    e.load(SRC);
    e.applyScenario(scenario({ owner: 600 }));
    e.toggleBreakpoint(5);
    expect(e.getState().breakpoints).toEqual([5]);
    expect(e.continue().currentSourceLine).toBe(5);
  });

  it("names the user's line in a compile error", () => {
    const e = new ScSimulatorEngine();
    e.load(SRC.replace("n = owner + 1;", "n = owner + ;"));
    expect(() => e.applyScenario(scenario({ owner: 600 }))).toThrow(/At line: 5:/);
  });
});

describe("ScSimulatorEngine — v3 numbers in creator and accounts (review)", () => {
  const C = "#pragma maxAuxVars 2\nlong n;\nvoid main() { n = 1; }";
  it("accepts JSON numbers and trailing-n strings wherever validation does", () => {
    for (const creator of [600, "600n", "6_00"] as const) {
      const e = new ScSimulatorEngine();
      e.load(C, creator as never);
      e.applyScenario({
        version: 3,
        creator: creator as never,
        accounts: [{ id: 1001 as never, balance: 100_0000_0000 as never }, { id: "1002n", balance: "1_0000_0000n" }],
        transactions: [{ blockheight: 0, sender: "1001", recipient: "999", amount: "5_0000_0000" }],
      });
      const accounts = e.getLedger().accounts;
      expect(BigInt(accounts.find((a) => a.id === "1001")!.balance)).toBe(95_0000_0000n);
      expect(accounts.find((a) => a.id === "1002")!.balance).toBe("100000000");
    }
  });
});

describe("ScSimulatorEngine — first-block transactions (#61)", () => {
  it("moves a blockheight-0 transaction's amount once, however many blocks are forged", () => {
    const e = new ScSimulatorEngine();
    e.load("#pragma maxAuxVars 2\nlong n;\nvoid main() { n = 1; }", "555");
    e.applyScenario({
      version: 3,
      accounts: [{ id: "1001", balance: "100_0000_0000" }],
      transactions: [
        { blockheight: 0, sender: "1001", recipient: "999", amount: "2_0000_0000" },
        { blockheight: 1, sender: "1001", recipient: "999", amount: "1_0000_0000" },
      ],
    });
    for (let block = 1; block <= 4; block++) {
      if (block > 1) e.forgeNextBlock();
      e.continue();
    }
    const balance = (id: string) => BigInt(e.getLedger().accounts.find((a) => a.id === id)!.balance);
    expect(balance("1001")).toBe(97_0000_0000n);
    expect(e.getLedger().transactions).toHaveLength(2);
    // The contract keeps what it received minus what running cost it.
    expect(balance("contract") + balance("fees")).toBe(3_0000_0000n);
  });
});

