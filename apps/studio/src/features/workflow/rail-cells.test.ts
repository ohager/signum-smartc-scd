import { describe, it, expect } from "bun:test";
import { compileCell, testCell, simulateCell, deployCell } from "./rail-cells";

describe("compileCell", () => {
  it("says nothing when no compile has happened", () => {
    expect(compileCell(undefined, 500)).toEqual({ fact: "—", tone: "neutral" });
  });

  it("reports a clean compile", () => {
    expect(compileCell({ sourceModified: 500, errorCount: 0 }, 500)).toEqual({
      fact: "compiles",
      tone: "good",
    });
  });

  it("reports the error count", () => {
    expect(compileCell({ sourceModified: 500, errorCount: 1 }, 500)).toEqual({
      fact: "1 error",
      tone: "bad",
    });
    expect(compileCell({ sourceModified: 500, errorCount: 3 }, 500).fact).toBe(
      "3 errors",
    );
  });

  it("refuses a verdict from before the last edit", () => {
    // The one way a status rail can actively mislead.
    expect(compileCell({ sourceModified: 400, errorCount: 0 }, 500)).toEqual({
      fact: "—",
      tone: "neutral",
    });
  });
});

describe("testCell", () => {
  // Over every test file of the project (#47): the rail's Test cell opens the suite.
  const fresh = (passed: number, failed = 0) => ({ sourceModified: 10, contractModified: 5, passed, failed });
  const file = (verdict?: ReturnType<typeof fresh>, modified = 10) => ({ modified, verdict });

  it("says so when the project has no test file at all", () => {
    expect(testCell([], 5)).toEqual({ fact: "no tests", tone: "neutral" });
  });

  it("says nothing until every test file has run", () => {
    expect(testCell([file(fresh(3)), file()], 5)).toEqual({ fact: "—", tone: "neutral" });
  });

  it("sums the passes when every file is fresh and green", () => {
    expect(testCell([file(fresh(3)), file(fresh(4))], 5)).toEqual({ fact: "7 green", tone: "good" });
  });

  it("reports failures from any fresh verdict, even if others are unknown", () => {
    expect(testCell([file(fresh(1, 2)), file()], 5)).toEqual({ fact: "2 failed", tone: "bad" });
    expect(testCell([file(fresh(1, 2)), file(fresh(0, 1))], 5).fact).toBe("3 failed");
  });

  it("is unknown when one file's verdict is stale", () => {
    // Edited after its run…
    expect(testCell([file(fresh(3)), file(fresh(4), 11)], 5).fact).toBe("—");
    // …or the contract changed since: a result depends on both files.
    expect(testCell([file(fresh(3)), file(fresh(4))], 6).fact).toBe("—");
  });

  it("ignores a stale failure", () => {
    expect(testCell([file(fresh(0, 1), 11), file(fresh(4))], 5).fact).toBe("—");
  });
});

describe("simulateCell", () => {
  it("counts the scenarios, because that is answerable live", () => {
    expect(simulateCell(3)).toEqual({ fact: "3 scenarios", tone: "neutral" });
    expect(simulateCell(1)).toEqual({ fact: "1 scenario", tone: "neutral" });
    expect(simulateCell(0)).toEqual({ fact: "no scenario", tone: "neutral" });
  });
});

describe("deployCell", () => {
  it("says nothing without a wallet, and explains itself", () => {
    expect(deployCell({ state: "no-wallet" })).toEqual({
      fact: "—",
      tone: "neutral",
      hint: "Connect a wallet to ask the chain",
    });
  });

  it("says nothing while asking", () => {
    expect(deployCell({ state: "asking" })).toEqual({
      fact: "…",
      tone: "neutral",
    });
  });

  it("says nothing when there is no code to ask about", () => {
    // No machine code hash without a compile, so there is no question to put
    // to the chain — and the previous answer, about different code, must not
    // stay on screen.
    expect(deployCell({ state: "no-code" })).toEqual({
      fact: "—",
      tone: "neutral",
      hint: "The contract does not compile yet",
    });
  });

  it("says a deploy is on its way until the chain lists it", () => {
    // The chain lists a contract only once it is in a block, minutes after the
    // deploy flow reports success; "not deployed" would be wrong all along.
    expect(deployCell({ state: "deploying" })).toEqual({
      fact: "deploying…",
      tone: "neutral",
      hint: "Waiting for the next block",
    });
  });

  it("reports that this code is nowhere on chain", () => {
    expect(
      deployCell({ state: "answered", total: 0, mine: 0, capped: false }),
    ).toEqual({
      fact: "not deployed",
      tone: "neutral",
    });
  });

  it("reports the count, which is the useful part", () => {
    expect(
      deployCell({ state: "answered", total: 3, mine: 0, capped: false }).fact,
    ).toBe("3 deployed");
  });

  it("names how many are yours when the wallet created some", () => {
    expect(
      deployCell({ state: "answered", total: 3, mine: 1, capped: false }).fact,
    ).toBe("3 · 1 yours");
  });

  it("caps a large answer rather than lying about the total", () => {
    // The node API returns no total, so ten results mean "at least ten".
    expect(
      deployCell({ state: "answered", total: 10, mine: 0, capped: true }).fact,
    ).toBe("9+ deployed");
  });
});
