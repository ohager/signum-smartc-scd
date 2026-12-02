import { describe, expect, it } from "bun:test";
import type { ScenarioFile, ScenarioFileV2 } from "./scenario.types";
import { injectInitializers, normalizeId, resolveContractId, upgradeScenario } from "./scenario-v3";

const tx = (recipient: string | number) => ({ blockheight: 1, sender: "600", recipient, amount: "5" });
const v3 = (over: Partial<ScenarioFile>): ScenarioFile => ({ version: 3, transactions: [], ...over });

describe("upgradeScenario (#49)", () => {
  it("upgrades v2", () => {
    const v2: ScenarioFileV2 = {
      version: 2,
      creator: "555",
      accounts: [{ id: "1001", balance: "1" }],
      transactions: [
        { block: 1, sender: "1001", amount: "5", txId: "7", message: "hi" },
        { block: 3, sender: "1001", amount: "1", messageHex: "01" },
      ],
    };
    expect(upgradeScenario(v2)).toEqual({
      version: 3,
      creator: "555",
      accounts: [{ id: "1001", balance: "1" }],
      transactions: [
        { blockheight: 0, sender: "1001", recipient: "999", amount: "5", txid: "7", messageText: "hi" },
        { blockheight: 2, sender: "1001", recipient: "999", amount: "1", messageHex: "01" },
      ],
    });
  });
});

describe("resolveContractId (#49)", () => {
  it("takes the recipient all transactions share", () => {
    expect(resolveContractId(v3({ transactions: [tx("1"), tx("1")] }))).toBe("1");
    expect(resolveContractId(v3({ transactions: [tx("1_000"), tx(1000)] }))).toBe("1000");
  });

  it("contractId wins over recipients", () => {
    expect(resolveContractId(v3({ contractId: "5", transactions: [tx("5"), tx("600")] }))).toBe("5");
  });

  it("is ambiguous when recipients differ and no contractId is given", () => {
    expect(resolveContractId(v3({ transactions: [tx("1"), tx("600")] }))).toBeNull();
  });

  it("is 999 without transactions", () => {
    expect(resolveContractId(v3({}))).toBe("999");
  });
});

describe("normalizeId", () => {
  it("normalises the forms the simulator accepts", () => {
    expect(normalizeId("1_000")).toBe("1000");
    expect(normalizeId(7)).toBe("7");
    expect(normalizeId("0x10")).toBe("16");
    expect(normalizeId("5n")).toBe("5");
  });
});

describe("injectInitializers (#49)", () => {
  it("puts TESTBED_ defines before the source with the testbed's rules", () => {
    // Wrapped like the testbed does it, so `#ifdef TESTBED` blocks in contracts behave as in tests.
    // Numbers bare, strings as text (even "600"), and "<digits>n" for ids beyond a JSON number.
    expect(injectInitializers("long x;", { n: 7, text: "600", label: "abc", big: "12_345_678_901_234_567_890n" })).toBe(
      '#ifndef TESTBED\n#define TESTBED 1\n#define TESTBED_n 7\n#define TESTBED_text "600"\n#define TESTBED_label "abc"\n#define TESTBED_big 12345678901234567890\n#endif\nlong x;',
    );
  });

  it("leaves the source alone without initializers", () => {
    expect(injectInitializers("long x;", undefined)).toBe("long x;");
    expect(injectInitializers("long x;", {})).toBe("long x;");
  });
});
