/**
 * The docs' languages: the Studio's nine (`apps/studio/src/i18n/locales.ts`).
 *
 * English lives at the root, so its URLs never change. Every other language
 * lives under its own folder in `src/content/docs/<dir>/` and mirrors the
 * English pages one to one; `locales.test.ts` keeps them in step.
 */

export interface DocsLocale {
  /** URL segment and content folder. Starlight wants these lower-case. */
  dir: string;
  /** BCP-47 tag, as the Studio's `LocaleId`. Keys sidebar translations. */
  lang: string;
  /** The language's name in itself, as the Studio's picker shows it. */
  label: string;
}

export const TRANSLATED_LOCALES: DocsLocale[] = [
  { dir: "de", lang: "de", label: "Deutsch" },
  { dir: "ru", lang: "ru", label: "Русский" },
  { dir: "uk", lang: "uk", label: "Українська" },
  { dir: "zh-cn", lang: "zh-CN", label: "简体中文" },
  { dir: "pt-br", lang: "pt-BR", label: "Português (Brasil)" },
  { dir: "fr", lang: "fr", label: "Français" },
  { dir: "es", lang: "es", label: "Español" },
  { dir: "it", lang: "it", label: "Italiano" },
];

/** Starlight's `locales` option. */
export function starlightLocales(): Record<string, { label: string; lang: string }> {
  return {
    root: { label: "English", lang: "en" },
    ...Object.fromEntries(
      TRANSLATED_LOCALES.map((l) => [l.dir, { label: l.label, lang: l.lang }]),
    ),
  };
}

/**
 * Sidebar labels that are not page titles (page titles come from each
 * translated page's frontmatter). Keyed by `lang`, as Starlight expects.
 */
export const SIDEBAR_LABELS = {
  startHere: {
    en: "Start here",
    de: "Erste Schritte",
    ru: "С чего начать",
    uk: "З чого почати",
    "zh-CN": "从这里开始",
    "pt-BR": "Comece aqui",
    fr: "Par où commencer",
    es: "Empieza aquí",
    it: "Inizia qui",
  },
  landing: {
    en: "Where are you coming from?",
    de: "Wo kommst du her?",
    ru: "С чем вы пришли?",
    uk: "З чим ви прийшли?",
    "zh-CN": "你从哪里开始？",
    "pt-BR": "De onde você vem?",
    fr: "D’où venez-vous ?",
    es: "¿De dónde vienes?",
    it: "Da dove arrivi?",
  },
  quickStart: {
    en: "Quick start",
    de: "Schnellstart",
    ru: "Быстрый старт",
    uk: "Швидкий старт",
    "zh-CN": "快速入门",
    "pt-BR": "Início rápido",
    fr: "Démarrage rapide",
    es: "Inicio rápido",
    it: "Guida rapida",
  },
  guides: {
    en: "Guides",
    de: "Anleitungen",
    ru: "Руководства",
    uk: "Посібники",
    "zh-CN": "指南",
    "pt-BR": "Guias",
    fr: "Guides",
    es: "Guías",
    it: "Guide",
  },
  reference: {
    en: "Reference",
    de: "Referenz",
    ru: "Справочник",
    uk: "Довідник",
    "zh-CN": "参考",
    "pt-BR": "Referência",
    fr: "Référence",
    es: "Referencia",
    it: "Riferimento",
  },
} satisfies Record<string, Record<string, string>>;

/** `{ label, translations }` for a sidebar entry. */
export function sidebarLabel(key: keyof typeof SIDEBAR_LABELS): {
  label: string;
  translations: Record<string, string>;
} {
  const { en, ...translations } = SIDEBAR_LABELS[key];
  return { label: en, translations };
}
