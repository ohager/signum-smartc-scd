import { CLIMATES, type Climate } from "@smartc-studio/climates";

/**
 * Code-block themes for Expressive Code, one per climate, made from the same
 * editor colours the Studio's Monaco themes use (`apps/studio/src/theme/
 * monaco-themes.ts`), so a snippet in the docs looks like it does in the editor.
 *
 * Shiki speaks TextMate scopes, Monaco its own token names; the mapping below
 * is the closest TextMate equivalent of each SmartC token rule.
 */

export interface CodeTheme {
  name: string;
  type: "light" | "dark";
  colors: Record<string, string>;
  tokenColors: { scope: string | string[]; settings: { foreground?: string; fontStyle?: string } }[];
}

function codeTheme(climate: Climate): CodeTheme {
  const { editor } = climate;
  return {
    name: climate.id,
    type: climate.base === "vs" ? "light" : "dark",
    colors: {
      "editor.background": editor.code,
      "editor.foreground": climate.text,
      "editorLineNumber.foreground": editor.gutter,
      "editor.selectionBackground": `${climate.accent1}40`,
    },
    tokenColors: [
      { scope: ["keyword", "keyword.control", "storage.modifier"], settings: { foreground: editor.keyword, fontStyle: "bold" } },
      { scope: ["storage.type", "entity.name.type", "support.type"], settings: { foreground: editor.type } },
      { scope: ["meta.preprocessor", "keyword.control.directive", "punctuation.definition.directive"], settings: { foreground: editor.type, fontStyle: "bold" } },
      { scope: ["entity.name.function", "support.function"], settings: { foreground: editor.type, fontStyle: "bold" } },
      { scope: ["constant.numeric"], settings: { foreground: editor.number } },
      { scope: ["string", "string.quoted"], settings: { foreground: editor.string } },
      { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: editor.comment, fontStyle: "italic" } },
      { scope: ["punctuation", "meta.brace", "keyword.operator"], settings: { foreground: editor.punctuation } },
      { scope: ["variable", "meta.definition.variable"], settings: { foreground: climate.text } },
    ],
  };
}

export function climateCodeThemes(): CodeTheme[] {
  return CLIMATES.map(codeTheme);
}

/** Expressive Code's `themeCssSelector`: themes follow the climate attribute. */
export function codeThemeSelector(theme: { name: string }): string {
  return `[data-climate="${theme.name}"]`;
}
