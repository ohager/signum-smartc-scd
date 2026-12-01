import JSON5 from "json5";
import type { ScenarioFileV2 } from "./scenario.types";
import { t } from "@/i18n/runtime";

export function defaultScenario(): ScenarioFileV2 {
  return {
    version: 2,
    creator: "555",
    accounts: [{ id: "1001", balance: "100_0000_0000" }],
    transactions: [{ block: 1, sender: "1001", amount: "5_0000_0000", message: "activate" }], // i18n-ignore — scenario data
  };
}

export type ValidationResult =
  | { valid: true; scenario: ScenarioFileV2 }
  | { valid: false; errors: string[] };

// numeric bigint string: digits + optional "_" separators, at least one digit
const isNum = (v: unknown): v is string => typeof v === "string" && /^[0-9_]+$/.test(v) && /[0-9]/.test(v);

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
  | "messageHex";

/** A problem in a scenario, without wording, so the UI and the assistant can phrase it each in their own language. */
export interface ScenarioIssue {
  key: ScenarioIssueKey;
  i?: number;
}

export function scenarioIssues(value: unknown): ScenarioIssue[] {
  const issues: ScenarioIssue[] = [];
  const v = value as any;
  if (!v || typeof v !== "object") return [{ key: "notObject" }];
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
      if (tx?.messageHex !== undefined && typeof tx.messageHex !== "string") issues.push({ key: "messageHex", i });
    });
  return issues;
}

/* Literal keys, so the typed `t` checks each message and its placeholder. */
const UI_MESSAGES: Record<ScenarioIssueKey, (i: number) => string> = {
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
};

export function validateScenario(value: unknown): ValidationResult {
  const errors = scenarioIssues(value).map(({ key, i }) => UI_MESSAGES[key](i ?? 0));
  return errors.length ? { valid: false, errors } : { valid: true, scenario: value as ScenarioFileV2 };
}

export function parseScenario(json: string): ScenarioFileV2 {
  const parsed = JSON5.parse(json); // JSON5: comments, trailing commas, unquoted keys
  const r = validateScenario(parsed);
  // The caller already says the scenario is invalid; the message is only the reasons.
  if (!r.valid) throw new Error(r.errors.join("; "));
  return r.scenario;
}

export function serializeScenario(scenario: ScenarioFileV2): string {
  return JSON.stringify(scenario, null, 2);
}
