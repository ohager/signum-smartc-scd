import JSON5 from "json5";
import type { ScenarioFile, ScenarioFileV2 } from "./scenario.types";
import { BIG_LITERAL, normalizeId, upgradeScenario } from "./scenario-v3";
import { t } from "@/i18n/runtime";

export function defaultScenario(): ScenarioFile {
  return {
    version: 3,
    creator: "555",
    accounts: [{ id: "1001", balance: "100_0000_0000" }],
    transactions: [{ blockheight: 0, sender: "1001", recipient: "999", amount: "5_0000_0000", messageText: "activate" }], // i18n-ignore — scenario data
  };
}

export type ValidationResult =
  | { valid: true; scenario: ScenarioFile }
  | { valid: false; errors: string[] };

// numeric bigint string: digits + optional "_" separators, at least one digit
const isNum = (v: unknown): v is string => typeof v === "string" && /^[0-9_]+$/.test(v) && /[0-9]/.test(v);

/*
 * v3 numbers, as the simulator parses them: a decimal or 0x string with "_" separators
 * and an optional trailing n, or a JSON integer within the safe range (beyond it the
 * simulator refuses, and JSON has already lost precision anyway).
 */
const isNum3 = (v: unknown, signed = false): boolean => {
  if (typeof v === "number") return Number.isSafeInteger(v) && (signed || v >= 0);
  if (typeof v !== "string") return false;
  if (v.startsWith("-") && !signed) return false;
  // BigInt (and so the simulator) reads "-16" but not "-0x10".
  if (/^-0x/i.test(v)) return false;
  const body = v.replace(/^-/, "").replace(/n$/, "");
  return /^0x[0-9a-f_]*[0-9a-f][0-9a-f_]*$/i.test(body) || /^[0-9_]*[0-9][0-9_]*$/.test(body);
};

/* Hex digits, two per byte: anything else makes the simulator (and the table) fail to read the message. */
const isHexMessage = (v: unknown): boolean => typeof v === "string" && /^([0-9a-f]{2})*$/i.test(v);

/* blockheight is read with Number() by the simulator: no "_", no trailing n. */
const isBlockheight = (v: unknown): boolean =>
  typeof v === "number" ? Number.isSafeInteger(v) && v >= 0 : typeof v === "string" && /^(0x[0-9a-f]+|[0-9]+)$/i.test(v);

const MAX_INITIALIZER_TEXT = 8;

export type ScenarioIssueKey =
  | "notObject"
  | "version"
  | "creator"
  | "accounts"
  | "account"
  | "transactions"
  | "block"
  | "senderAmount"
  | "txId"
  | "message"
  | "messageHex"
  // v3 (#49)
  | "recipientBlockheight"
  | "number"
  | "messageArr"
  | "tokens"
  | "ambiguousRecipient"
  | "contractId"
  | "initializer";

/** A problem in a scenario, without wording, so the UI and the assistant can phrase it each in their own language. */
export interface ScenarioIssue {
  key: ScenarioIssueKey;
  i?: number;
  /** The initializer concerned. */
  name?: string;
}

export function scenarioIssues(value: unknown): ScenarioIssue[] {
  const v = value as any;
  if (!v || typeof v !== "object") return [{ key: "notObject" }];
  return v.version === 3 ? v3Issues(v) : v2Issues(v);
}

function v2Issues(v: any): ScenarioIssue[] {
  const issues: ScenarioIssue[] = [];
  if (v.version !== 2) issues.push({ key: "version" });
  if (!isNum(v.creator)) issues.push({ key: "creator" });
  if (!Array.isArray(v.accounts)) issues.push({ key: "accounts" });
  else
    v.accounts.forEach((a: any, i: number) => {
      if (!isNum(a?.id) || !isNum(a?.balance)) issues.push({ key: "account", i });
    });
  if (!Array.isArray(v.transactions)) issues.push({ key: "transactions" });
  else
    v.transactions.forEach((tx: any, i: number) => {
      if (typeof tx?.block !== "number" || !Number.isInteger(tx.block) || tx.block < 1) issues.push({ key: "block", i });
      if (!isNum(tx?.sender) || !isNum(tx?.amount)) issues.push({ key: "senderAmount", i });
      if (tx?.txId !== undefined && !isNum(tx.txId)) issues.push({ key: "txId", i });
      if (tx?.message !== undefined && typeof tx.message !== "string") issues.push({ key: "message", i });
      if (tx?.messageHex !== undefined && !isHexMessage(tx.messageHex)) issues.push({ key: "messageHex", i });
    });
  return issues;
}

function v3Issues(v: any): ScenarioIssue[] {
  const issues: ScenarioIssue[] = [];
  if (v.creator !== undefined && !isNum3(v.creator)) issues.push({ key: "creator" });
  if (v.contractId !== undefined && !isNum3(v.contractId)) issues.push({ key: "contractId" });
  if (v.accounts !== undefined) {
    if (!Array.isArray(v.accounts)) issues.push({ key: "accounts" });
    else
      v.accounts.forEach((a: any, i: number) => {
        const balanceOk = a?.balance === undefined || isNum3(a.balance);
        const labelOk = a?.label === undefined || typeof a.label === "string";
        if (!isNum3(a?.id) || !balanceOk || !labelOk) issues.push({ key: "account", i });
      });
  }
  if (v.initializers !== undefined) {
    for (const [name, value] of Object.entries((v.initializers ?? {}) as Record<string, unknown>)) {
      const ok =
        typeof value === "number"
          ? Number.isSafeInteger(value)
          : typeof value === "string" && (BIG_LITERAL.test(value) || value.length <= MAX_INITIALIZER_TEXT);
      if (!ok) issues.push({ key: "initializer", name });
    }
  }
  if (!Array.isArray(v.transactions)) {
    issues.push({ key: "transactions" });
    return issues;
  }
  const recipients = new Set<string>();
  v.transactions.forEach((tx: any, i: number) => {
    if (!tx || typeof tx !== "object" || tx.recipient === undefined || tx.blockheight === undefined) {
      issues.push({ key: "recipientBlockheight", i });
      return;
    }
    const numeric = [tx.sender, tx.recipient, tx.amount, ...(tx.txid !== undefined ? [tx.txid] : [])];
    if (!isBlockheight(tx.blockheight) || !numeric.every((n) => isNum3(n))) issues.push({ key: "number", i });
    else recipients.add(normalizeId(tx.recipient));
    if (tx.messageArr !== undefined && !(Array.isArray(tx.messageArr) && tx.messageArr.every((n: unknown) => isNum3(n, true))))
      issues.push({ key: "messageArr", i });
    if (tx.messageText !== undefined && typeof tx.messageText !== "string") issues.push({ key: "message", i });
    if (tx.messageHex !== undefined && !isHexMessage(tx.messageHex)) issues.push({ key: "messageHex", i });
    if (tx.tokens !== undefined && !(Array.isArray(tx.tokens) && tx.tokens.every((t: any) => isNum3(t?.asset) && isNum3(t?.quantity))))
      issues.push({ key: "tokens", i });
  });
  if (v.contractId === undefined && recipients.size > 1) issues.push({ key: "ambiguousRecipient" });
  return issues;
}

/* Literal keys, so the typed `t` checks each message and its placeholder. */
const UI_MESSAGES: Record<ScenarioIssueKey, (i: number, name: string) => string> = {
  notObject: () => t("simulator.scenario.invalid.notObject"),
  version: () => t("simulator.scenario.invalid.version"),
  creator: () => t("simulator.scenario.invalid.creator"),
  accounts: () => t("simulator.scenario.invalid.accounts"),
  account: (i) => t("simulator.scenario.invalid.account", { i }),
  transactions: () => t("simulator.scenario.invalid.transactions"),
  block: (i) => t("simulator.scenario.invalid.block", { i }),
  senderAmount: (i) => t("simulator.scenario.invalid.senderAmount", { i }),
  txId: (i) => t("simulator.scenario.invalid.txId", { i }),
  message: (i) => t("simulator.scenario.invalid.message", { i }),
  messageHex: (i) => t("simulator.scenario.invalid.messageHex", { i }),
  recipientBlockheight: (i) => t("simulator.scenario.invalid.recipientBlockheight", { i }),
  number: (i) => t("simulator.scenario.invalid.number", { i }),
  messageArr: (i) => t("simulator.scenario.invalid.messageArr", { i }),
  tokens: (i) => t("simulator.scenario.invalid.tokens", { i }),
  ambiguousRecipient: () => t("simulator.scenario.invalid.ambiguousRecipient"),
  contractId: () => t("simulator.scenario.invalid.contractId"),
  initializer: (_i, name) => t("simulator.scenario.invalid.initializer", { name }),
};

/** Valid scenarios come back as v3: a v2 file is upgraded here, once (#49). */
export function validateScenario(value: unknown): ValidationResult {
  const errors = scenarioIssues(value).map(({ key, i, name }) => UI_MESSAGES[key](i ?? 0, name ?? ""));
  if (errors.length) return { valid: false, errors };
  const s = value as ScenarioFile | ScenarioFileV2;
  return { valid: true, scenario: s.version === 3 ? s : upgradeScenario(s) };
}

export function parseScenario(json: string): ScenarioFile {
  const parsed = JSON5.parse(json); // JSON5: comments, trailing commas, unquoted keys
  const r = validateScenario(parsed);
  // The caller already says the scenario is invalid; the message is only the reasons.
  if (!r.valid) throw new Error(r.errors.join("; "));
  return r.scenario;
}

export function serializeScenario(scenario: ScenarioFile): string {
  return JSON.stringify(scenario, null, 2);
}
