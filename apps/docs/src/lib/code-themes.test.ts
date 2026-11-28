import { describe, it, expect } from "bun:test";
import { CLIMATES } from "@smartc-studio/climates";
import { climateCodeThemes, codeThemeSelector } from "./code-themes";

describe("climateCodeThemes", () => {
  const themes = climateCodeThemes();

  it("makes one theme per climate, named after it", () => {
    expect(themes.map((t) => t.name)).toEqual(CLIMATES.map((c) => c.id));
  });

  it("paints the code ground and keywords like the Studio editor", () => {
    for (const climate of CLIMATES) {
      const theme = themes.find((t) => t.name === climate.id)!;
      expect(theme.type).toBe(climate.base === "vs" ? "light" : "dark");
      expect(theme.colors["editor.background"]).toBe(climate.editor.code);
      const keyword = theme.tokenColors.find((r) => [r.scope].flat().includes("keyword"));
      expect(keyword?.settings.foreground).toBe(climate.editor.keyword);
      const comment = theme.tokenColors.find((r) => [r.scope].flat().includes("comment"));
      expect(comment?.settings.foreground).toBe(climate.editor.comment);
    }
  });
});

describe("codeThemeSelector", () => {
  it("switches code themes with the climate attribute, not Starlight's light/dark", () => {
    expect(codeThemeSelector({ name: "solaris" })).toBe('[data-climate="solaris"]');
  });
});
