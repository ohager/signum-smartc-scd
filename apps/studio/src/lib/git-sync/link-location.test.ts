import { describe, expect, it } from "bun:test";
import { linkLocation, linkWebUrl } from "./link-location.ts";

const base = { owner: "ohager", repo: "studio-test-repo", branch: "main", path: "contract-2" };

describe("linkLocation", () => {
  it("names repo, branch and folder", () => {
    expect(linkLocation(base)).toBe("ohager/studio-test-repo · main · contract-2");
  });

  it("shows the repo root as /", () => {
    expect(linkLocation({ ...base, path: "" })).toBe("ohager/studio-test-repo · main · /");
  });
});

describe("linkWebUrl", () => {
  it("points at the folder on the branch", () => {
    expect(linkWebUrl(base)).toBe("https://github.com/ohager/studio-test-repo/tree/main/contract-2");
  });

  it("points at the branch for the repo root", () => {
    expect(linkWebUrl({ ...base, path: "" })).toBe("https://github.com/ohager/studio-test-repo/tree/main");
  });

  it("encodes each segment but keeps the slashes", () => {
    expect(linkWebUrl({ ...base, branch: "feat/x y", path: "contracts/a b" })).toBe(
      "https://github.com/ohager/studio-test-repo/tree/feat/x%20y/contracts/a%20b",
    );
  });
});
