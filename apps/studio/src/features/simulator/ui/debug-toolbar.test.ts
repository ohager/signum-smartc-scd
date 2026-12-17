import { describe, expect, it } from "bun:test";
import { scenarioLabel } from "./debug-toolbar";

describe("scenarioLabel", () => {
  it("drops the suffix every scenario file shares", () => {
    expect(scenarioLabel("04-max-batch.scenario.json")).toBe("04-max-batch");
  });

  it("leaves names without it alone, such as a replayed test", () => {
    expect(scenarioLabel("Replay: mints a token")).toBe("Replay: mints a token");
  });
});
