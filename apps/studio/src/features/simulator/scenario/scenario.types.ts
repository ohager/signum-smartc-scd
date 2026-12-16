/* ---- v2: the Studio's original format, still read (converted to v3 on load) ---- */

export interface ScenarioTxV2 {
  block: number; // 1-based; block 1 = first forged (activation) block
  sender: string; // numeric account id (bigint as string; "_" allowed)
  amount: string; // NQT string; "_" separators allowed
  txId?: string; // optional self-defined tx id (bigint as string); random if omitted
  message?: string; // → messageText
  messageHex?: string; // → messageHex; hex-encoded payload, as `asHexMessage` produces
}

export interface ScenarioAccount {
  id: string; // numeric account id (bigint as string; "_" allowed)
  balance: string; // NQT string; "_" separators allowed
}

export interface ScenarioFileV2 {
  version: 2;
  creator: string; // numeric account id (bigint as string)
  accounts: ScenarioAccount[];
  transactions: ScenarioTxV2[];
}

/* ---- v3 (#49): `transactions` is the simulator's own TransactionObj list as JSON ---- */

/** A numeric string ("_" separators, 0x…, trailing n) or a JSON integer within the safe range. */
export type Num = string | number;

/**
 * One transaction exactly as `smartc-signum-simulator` parses it, so the same list goes to
 * `SimulatorTestbed.runScenario` in a test unchanged.
 */
export interface ScenarioTx {
  blockheight: Num; // 0-based, the simulator's own numbering
  sender: Num;
  recipient: Num;
  amount: Num; // NQT
  txid?: Num;
  messageArr?: Num[]; // longs, one per 8 bytes
  messageText?: string;
  messageHex?: string;
  tokens?: { asset: Num; quantity: Num }[];
}

export interface ScenarioFile {
  version: 3;
  transactions: ScenarioTx[];
  creator?: Num; // default 555, as in the testbed
  contractId?: string; // else the recipient all transactions share, else 999
  /** Pre-funding (so the ledger view never goes negative) and names for the table (#50); an entry may only name an account. */
  accounts?: { id: Num; balance?: Num; label?: string }[];
  initializers?: Record<string, string | number>; // #define TESTBED_<name> <value>
}
