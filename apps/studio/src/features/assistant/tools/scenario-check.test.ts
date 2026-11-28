import { describe, it, expect } from "bun:test";
import { checkScenarioText } from "./scenario-check";

describe("checkScenarioText", () => {
  it("accepts JSON5 with comments, unquoted keys and _ separators", () => {
    const text = '{version:2, creator:"555", accounts:[{id:"1", balance:"100_0000_0000"}], // c\n transactions:[]}';
    expect(checkScenarioText(text)).toEqual([]);
  });

  it("reports a parse error", () => {
    expect(checkScenarioText("{")[0]).toStartWith("Not valid JSON5");
  });

  it("reports problems in English with the index", () => {
    const issues = checkScenarioText('{"version":2,"creator":"1","accounts":[],"transactions":[{"block":0,"sender":"1","amount":"1"}]}');
    expect(issues).toEqual(["transactions[0] needs an integer block >= 1"]);
  });
});
