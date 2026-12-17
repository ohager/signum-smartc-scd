import { describe, expect, it } from "bun:test";
import { defaultProjectName } from "./import-name";

describe("defaultProjectName", () => {
  const ref = { owner: "o", repo: "repo" };

  it("uses the repo name for the repo root", () => {
    expect(defaultProjectName(ref, "")).toBe("repo");
  });

  it("uses the last path segment of the folder", () => {
    expect(defaultProjectName(ref, "contracts")).toBe("contracts");
    expect(defaultProjectName(ref, "contracts/token")).toBe("token");
  });
});
