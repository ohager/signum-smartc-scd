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

  it("reports v3 problems in English (#49)", () => {
    const tx = '{"blockheight":1,"sender":"600","recipient":"1","amount":"5"}';
    expect(checkScenarioText('{"version":3,"transactions":[{"sender":"6","amount":"1"}]}')).toEqual(["transactions[0] needs recipient and blockheight"]);
    expect(checkScenarioText(`{"version":3,"transactions":[${tx},{"blockheight":1,"sender":"600","recipient":"7","amount":"5"}]}`)).toEqual([
      "transactions go to several recipients; set contractId",
    ]);
    expect(checkScenarioText(`{"version":3,"initializers":{"label":"abcdefghi"},"transactions":[${tx}]}`)).toEqual([
      'initializer label: text is at most 8 characters; write numbers as JSON numbers or as "123n"',
    ]);
  });
});
