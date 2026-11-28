import JSON5 from "json5";
import { scenarioIssues, type ScenarioIssueKey } from "@/features/simulator/scenario/scenario-io";

/* Agent-facing and therefore English whatever the UI language; same wording as the English UI. */
const MESSAGES: Record<ScenarioIssueKey, string> = {
  notObject: "not an object",
  version: "version must be 2",
  creator: "creator must be a numeric account id",
  accounts: "accounts must be an array",
  account: "accounts[{i}] needs numeric id and balance",
  transactions: "transactions must be an array",
  block: "transactions[{i}] needs an integer block >= 1",
  senderAmount: "transactions[{i}] needs numeric sender and amount",
  txId: "transactions[{i}] txId must be numeric",
  message: "transactions[{i}] message must be a string",
  messageHex: "transactions[{i}] messageHex must be a string",
};

/** The problems of a scenario file's text, in English; empty when it is a valid v2 scenario. */
export function checkScenarioText(text: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON5.parse(text);
  } catch (e) {
    return [`Not valid JSON5: ${e instanceof Error ? e.message : String(e)}`];
  }
  return scenarioIssues(parsed).map(({ key, i }) => MESSAGES[key].replace("{i}", String(i)));
}

export function isScenarioName(name: string): boolean {
  return name.toLowerCase().endsWith(".scenario.json");
}
