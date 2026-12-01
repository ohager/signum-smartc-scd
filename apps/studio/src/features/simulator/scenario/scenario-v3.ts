import type { Num, ScenarioFile, ScenarioFileV2, ScenarioTx } from "./scenario.types";

/** Where `SimNode` puts a contract loaded without an id; also the id every v2 scenario used. */
export const DEFAULT_CONTRACT_ID = "999";

/** A numeric value in the forms the simulator accepts, as a plain decimal string. */
export function normalizeId(n: Num): string {
  if (typeof n === "number") return String(n);
  const stripped = n.replace(/_/g, "").replace(/n$/, "");
  return BigInt(stripped).toString();
}

/*
 * v2 → v3, done once where a scenario is parsed, so everything downstream sees v3 only.
 * v2 always targeted the contract (at 999) and counted blocks from 1.
 */
export function upgradeScenario(v2: ScenarioFileV2): ScenarioFile {
  return {
    version: 3,
    creator: v2.creator,
    accounts: v2.accounts,
    transactions: v2.transactions.map((tx) => {
      const out: ScenarioTx = { blockheight: tx.block - 1, sender: tx.sender, recipient: DEFAULT_CONTRACT_ID, amount: tx.amount };
      if (tx.txId !== undefined) out.txid = tx.txId;
      if (tx.message !== undefined) out.messageText = tx.message;
      if (tx.messageHex !== undefined) out.messageHex = tx.messageHex;
      return out;
    }),
  };
}

/*
 * The id the project's contract is loaded at: `contractId`, else the recipient all
 * transactions share, else 999. Null when recipients differ and no `contractId` says
 * which one is the contract (a transaction to a plain account is legal, so no guessing).
 */
export function resolveContractId(s: ScenarioFile): string | null {
  if (s.contractId !== undefined) return normalizeId(s.contractId);
  const recipients = new Set(s.transactions.map((tx) => normalizeId(tx.recipient)));
  if (recipients.size === 0) return DEFAULT_CONTRACT_ID;
  return recipients.size === 1 ? [...recipients][0]! : null;
}

const NUMERIC = /^-?(0x[0-9a-f_]+|[0-9_]+)n?$/i;

/*
 * The testbed's initializers: `#define TESTBED_<name> <value>` before the source. Unlike
 * the testbed, numeric strings are written bare: in a scenario file ids are strings, so
 * "600" means the number. Other strings are quoted. Only for the simulation; the
 * .smart.c file is untouched.
 */
export function injectInitializers(source: string, initializers: ScenarioFile["initializers"]): string {
  const entries = Object.entries(initializers ?? {});
  if (entries.length === 0) return source;
  const defines = entries.map(([name, value]) => {
    const literal = typeof value === "number" || NUMERIC.test(value) ? String(value) : `"${value}"`;
    return `#define TESTBED_${name} ${literal}\n`;
  });
  // The testbed's wrapping, so `#ifdef TESTBED` blocks in contracts behave as in tests.
  return `#ifndef TESTBED\n#define TESTBED 1\n${defines.join("")}#endif\n${source}`;
}
