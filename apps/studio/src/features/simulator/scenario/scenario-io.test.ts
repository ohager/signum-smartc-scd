import { describe, it, expect } from "bun:test";
import { parseScenario, serializeScenario, validateScenario, defaultScenario, scenarioIssues } from "./scenario-io";

describe("scenario-io (v2)", () => {
  it("defaultScenario round-trips through serialize/parse", () => {
    const s = defaultScenario();
    expect(parseScenario(serializeScenario(s))).toEqual(s);
  });
  it("validateScenario accepts the default", () => {
    expect(validateScenario(defaultScenario()).valid).toBe(true);
  });
  it("rejects a non-2 version (old v1 files fall through)", () => {
    const r = validateScenario({ version: 1, contract: {}, accounts: [], timeline: [] });
    expect(r.valid).toBe(false);
  });
  it("rejects a missing creator", () => {
    expect(validateScenario({ version: 2, accounts: [], transactions: [] }).valid).toBe(false);
  });
  it("rejects a non-numeric account id", () => {
    const bad = { version: 2, creator: "555", accounts: [{ id: "alice", balance: "100" }], transactions: [] };
    expect(validateScenario(bad).valid).toBe(false);
  });
  it("rejects a non-numeric creator", () => {
    expect(validateScenario({ version: 2, creator: "boss", accounts: [], transactions: [] }).valid).toBe(false);
  });
  it("rejects a transaction with block < 1", () => {
    const bad = { version: 2, creator: "555", accounts: [], transactions: [{ block: 0, sender: "1001", amount: "1" }] };
    expect(validateScenario(bad).valid).toBe(false);
  });
  it("accepts an optional numeric txId", () => {
    const ok = { version: 2, creator: "555", accounts: [], transactions: [{ block: 1, sender: "1001", amount: "1", txId: "42" }] };
    expect(validateScenario(ok).valid).toBe(true);
  });
  it("parseScenario throws on invalid JSON", () => {
    expect(() => parseScenario("{ not json")).toThrow();
  });
  it("accepts JSON5 (comments, trailing commas, unquoted keys)", () => {
    const src = `{
      // activation
      version: 2,
      creator: "555",
      accounts: [ { id: "1001", balance: "100", }, ],
      transactions: [ { block: 1, sender: "1001", amount: "5" }, ],
    }`;
    const s = parseScenario(src);
    // v2 is upgraded on load (#49).
    expect(s.version).toBe(3);
    expect(s.transactions.length).toBe(1);
  });

  it("accepts an optional messageHex", () => {
    const ok = {
      version: 2,
      creator: "555",
      accounts: [],
      transactions: [{ block: 1, sender: "1001", amount: "1", messageHex: "00ff" }],
    };
    expect(validateScenario(ok).valid).toBe(true);
  });

  it("rejects a non-string messageHex", () => {
    const bad = {
      version: 2,
      creator: "555",
      accounts: [],
      transactions: [{ block: 1, sender: "1001", amount: "1", messageHex: 42 }],
    };
    expect(validateScenario(bad).valid).toBe(false);
  });
  it("scenarioIssues returns language-neutral keys", () => {
    expect(scenarioIssues({ version: 1, creator: "x", accounts: [], transactions: [] })).toEqual([{ key: "version" }, { key: "creator" }]);
    expect(scenarioIssues({ version: 2, creator: "1", accounts: [{ id: "a" }], transactions: [] })).toEqual([{ key: "account", i: 0 }]);
    expect(scenarioIssues(defaultScenario())).toEqual([]);
  });
});

describe("scenario-io (v3, #49)", () => {
  const tx = (over: Record<string, unknown> = {}) => ({ blockheight: 1, sender: "600", recipient: "1", amount: "5", ...over });
  const v3 = (over: Record<string, unknown>) => ({ version: 3, transactions: [tx()], ...over });

  it("accepts a minimal v3 file", () => {
    expect(scenarioIssues({ version: 3, transactions: [tx()] })).toEqual([]);
  });

  it("the default scenario is v3", () => {
    expect(defaultScenario().version).toBe(3);
    expect(scenarioIssues(defaultScenario())).toEqual([]);
  });

  it("requires recipient and blockheight on v3 transactions", () => {
    expect(scenarioIssues(v3({ transactions: [tx(), { sender: "600", amount: "5" }] }))).toEqual([{ key: "recipientBlockheight", i: 1 }]);
  });

  it("accepts JSON numbers within the safe range, rejects unsafe ones", () => {
    expect(scenarioIssues(v3({ transactions: [tx({ amount: 50000000, blockheight: "2" })] }))).toEqual([]);
    expect(scenarioIssues(v3({ transactions: [tx({ amount: 9007199254740993 })] }))).toEqual([{ key: "number", i: 0 }]);
    for (const ok of ["0x10", "0xff", "5n", "1_000"]) expect(scenarioIssues(v3({ transactions: [tx({ amount: ok })] }))).toEqual([]);
    for (const bad of ["abc", "0x", "-5", "_"]) expect(scenarioIssues(v3({ transactions: [tx({ amount: bad })] }))).toEqual([{ key: "number", i: 0 }]);
    expect(scenarioIssues(v3({ transactions: [tx({ messageArr: ["-5", "0x1F", 3] })] }))).toEqual([]);
    expect(scenarioIssues(v3({ transactions: [tx({ messageArr: "1" })] }))).toEqual([{ key: "messageArr", i: 0 }]);
  });

  it("accepts only blockheights the simulator reads exactly (review)", () => {
    // The simulator reads blockheight with Number(): "_" and a trailing n would become NaN.
    for (const ok of [2, "2", "0x2"]) expect(scenarioIssues(v3({ transactions: [tx({ blockheight: ok })] }))).toEqual([]);
    for (const bad of ["1_0", "2n", -1, 1.5]) expect(scenarioIssues(v3({ transactions: [tx({ blockheight: bad })] }))).toEqual([{ key: "number", i: 0 }]);
  });

  it("rejects ambiguous recipients without contractId", () => {
    const two = [tx(), tx({ recipient: "600" })];
    expect(scenarioIssues(v3({ transactions: two }))).toEqual([{ key: "ambiguousRecipient" }]);
    expect(scenarioIssues(v3({ transactions: two, contractId: "1" }))).toEqual([]);
  });

  it("rejects an initializer string over 8 characters", () => {
    expect(scenarioIssues(v3({ initializers: { label: "abcdefghi" } }))).toEqual([{ key: "initializer", name: "label" }]);
    expect(scenarioIssues(v3({ initializers: { label: "abcdefgh", owner: "600", n: 7, big: "12345678901234567890n" } }))).toEqual([]);
    // A long numeric string without the trailing n is text, and too long for it.
    expect(scenarioIssues(v3({ initializers: { big: "12345678901234567890" } }))).toEqual([{ key: "initializer", name: "big" }]);
    expect(scenarioIssues(v3({ contractId: "abc" }))).toEqual([{ key: "contractId" }]);
  });

  it("parses a commented v2 file into v3", () => {
    const s = parseScenario(`{
      // two tips
      version: 2, creator: "555", accounts: [],
      transactions: [ { block: 1, sender: "1001", amount: "5" }, { block: 4, sender: "1001", amount: "1" } ],
    }`);
    expect(s.version).toBe(3);
    expect(s.transactions.map((t) => [t.blockheight, t.recipient])).toEqual([[0, "999"], [3, "999"]]);
  });

  it("version must be 2 or 3", () => {
    expect(scenarioIssues({ version: 4, transactions: [] })[0]).toEqual({ key: "version" });
  });
});

describe("scenario-io v3 account labels (#50)", () => {
  it("v3 accepts accounts with a label and without a balance", () => {
    expect(scenarioIssues({ version: 3, accounts: [{ id: "600", label: "operator" }], transactions: [] })).toEqual([]);
  });
  it("v3 rejects a non-string label", () => {
    expect(scenarioIssues({ version: 3, accounts: [{ id: "600", balance: "1", label: 5 }], transactions: [] })).toEqual([{ key: "account", i: 0 }]);
  });
});

describe("scenario-io message validation (#50 review)", () => {
  const withTx = (extra: object) => ({ version: 3, transactions: [{ blockheight: 0, sender: "1", recipient: "1", amount: "0", ...extra }] });
  it("v3 rejects messageHex that is not hex digits, two per byte", () => {
    for (const hex of ["0x01", "zz", "01 02", "1"]) expect(scenarioIssues(withTx({ messageHex: hex }))).toEqual([{ key: "messageHex", i: 0 }]);
    expect(scenarioIssues(withTx({ messageHex: "0100" }))).toEqual([]);
    expect(scenarioIssues(withTx({ messageHex: "" }))).toEqual([]);
  });
  it("v2 rejects messageHex that is not hex digits", () => {
    const v2 = { version: 2, creator: "555", accounts: [], transactions: [{ block: 1, sender: "1", amount: "0", messageHex: "zz" }] };
    expect(scenarioIssues(v2)).toEqual([{ key: "messageHex", i: 0 }]);
  });
  it("v3 rejects a negative hex value in messageArr", () => {
    expect(scenarioIssues(withTx({ messageArr: ["-0x10"] }))).toEqual([{ key: "messageArr", i: 0 }]);
    expect(scenarioIssues(withTx({ messageArr: ["-16", "0x10"] }))).toEqual([]);
  });
});
