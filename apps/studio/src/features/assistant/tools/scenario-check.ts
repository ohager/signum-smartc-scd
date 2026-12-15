import JSON5 from "json5";
import { scenarioIssues, type ScenarioIssueKey } from "@/features/simulator/scenario/scenario-io";

/* Agent-facing and therefore English whatever the UI language; same wording as the English UI. */
const MESSAGES: Record<ScenarioIssueKey, string> = {
  notObject: "not an object",
  version: "version must be 2 or 3",
  creator: "creator must be a numeric account id",
  accounts: "accounts must be an array",
  account: "accounts[{i}] needs a numeric id; balance must be numeric, label text",
  transactions: "transactions must be an array",
  block: "transactions[{i}] needs an integer block >= 1",
  senderAmount: "transactions[{i}] needs numeric sender and amount",
  txId: "transactions[{i}] txId must be numeric",
  message: "transactions[{i}] message must be a string",
  messageHex: "transactions[{i}] messageHex must be hex digits, two per byte",
  recipientBlockheight: "transactions[{i}] needs recipient and blockheight",
  number: "transactions[{i}] has a malformed or too large number (use numeric strings)",
  messageArr: "transactions[{i}] messageArr must be a list of numbers",
  tokens: "transactions[{i}] tokens must be a list of { asset, quantity }",
  ambiguousRecipient: "transactions go to several recipients; set contractId",
  contractId: "contractId must be a numeric account id",
  initializer: 'initializer {name}: text is at most 8 characters; write numbers as JSON numbers or as "123n"',
};

/** The problems of a scenario file's text, in English; empty when it is a valid v2 or v3 scenario. */
export function checkScenarioText(text: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON5.parse(text);
  } catch (e) {
    return [`Not valid JSON5: ${e instanceof Error ? e.message : String(e)}`];
  }
  return scenarioIssues(parsed).map(({ key, i, name }) => MESSAGES[key].replace("{i}", String(i)).replace("{name}", name ?? ""));
}

export function isScenarioName(name: string): boolean {
  return name.toLowerCase().endsWith(".scenario.json");
}
