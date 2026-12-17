import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DescriptionButton } from "./description-button";

const render = (value: string, readOnly = false) =>
  renderToStaticMarkup(<DescriptionButton value={value} row={1} readOnly={readOnly} onCommit={() => {}} />);

describe("DescriptionButton", () => {
  it("names the whole description for screen readers, however long it is", () => {
    const long = "Alice deposits 100 SIGNA so the contract can pay out the first round of rewards";
    expect(render(long)).toContain(`aria-label="Description: ${long}"`);
  });

  it("offers to add a description to a row without one", () => {
    expect(render("")).toContain('aria-label="Add a description"');
  });

  it("shows a read-only description but cannot edit it", () => {
    expect(render("note", true)).toContain('aria-disabled="true"');
  });

  it("shows nothing for a read-only row without a description", () => {
    expect(render("", true)).toBe("");
    expect(render("  ", true)).toBe("");
  });
});
