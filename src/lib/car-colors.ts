import type { AppLocale } from "@/i18n/routing";

/**
 * Curated car color keys seeded into `car_colors`.
 * Base labels and composed display phrases live here (admin + public cards/detail).
 * Finish filter labels remain in messages/{locale}.json → colorFinishes.
 */
export const CAR_COLOR_KEYS = [
  "black",
  "gray",
  "white",
  "silver",
  "red",
  "orange",
  "yellow",
  "gold",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
  "brown",
  "beige",
  "zamac",
  "ivory",
  "multicolor",
] as const;

export type CarColorKey = (typeof CAR_COLOR_KEYS)[number];

export const CAR_COLOR_FINISHES = [
  "metallic",
  "matte",
  "metalflake",
  "chrome",
  "spectraflame",
  "clear",
] as const;

export type CarColorFinish = (typeof CAR_COLOR_FINISHES)[number];

const COLOR_ORDER = new Map(CAR_COLOR_KEYS.map((k, i) => [k, i]));

/** Preserve brand casing in English finish phrases (e.g. ZAMAC, Multicolor). */
function englishFinishSubject(base: string): string {
  if (base === "ZAMAC" || base === "Multicolor") return base;
  return base.toLowerCase();
}

const COLOR_LABELS: Record<AppLocale, Record<CarColorKey, string>> = {
  en: {
    black: "Black",
    gray: "Gray",
    white: "White",
    silver: "Silver",
    red: "Red",
    orange: "Orange",
    yellow: "Yellow",
    gold: "Gold",
    green: "Green",
    teal: "Teal",
    blue: "Blue",
    purple: "Purple",
    pink: "Pink",
    brown: "Brown",
    beige: "Beige",
    zamac: "ZAMAC",
    ivory: "Ivory",
    multicolor: "Multicolor",
  },
  pt: {
    black: "Preto",
    gray: "Cinza",
    white: "Branco",
    silver: "Prata",
    red: "Vermelho",
    orange: "Laranja",
    yellow: "Amarelo",
    gold: "Dourado",
    green: "Verde",
    teal: "Azul-petróleo",
    blue: "Azul",
    purple: "Roxo",
    pink: "Rosa",
    brown: "Marrom",
    beige: "Bege",
    zamac: "ZAMAC",
    ivory: "Marfim",
    multicolor: "Multicolorido",
  },
};

export function sortCarColorKeys(keys: string[]): CarColorKey[] {
  return [...new Set(keys)]
    .filter((k): k is CarColorKey =>
      CAR_COLOR_KEYS.includes(k as CarColorKey),
    )
    .sort(
      (a, b) =>
        (COLOR_ORDER.get(a) ?? 999) - (COLOR_ORDER.get(b) ?? 999),
    );
}

export function colorKeyLabel(
  locale: AppLocale,
  key: string | null | undefined,
): string | null {
  if (!key) return null;
  return COLOR_LABELS[locale][key as CarColorKey] ?? key;
}

export function isCarColorKey(value: string): value is CarColorKey {
  return CAR_COLOR_KEYS.includes(value as CarColorKey);
}

export function isCarColorFinish(value: string): value is CarColorFinish {
  return CAR_COLOR_FINISHES.includes(value as CarColorFinish);
}

export function normalizeColorName(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function applyFinishToPhrase(
  locale: AppLocale,
  base: string,
  finish: CarColorFinish | null | undefined,
  keyForChrome?: CarColorKey | null,
): string {
  if (!finish) return base;

  if (finish === "chrome" && keyForChrome === "silver") {
    return locale === "pt" ? "Prata cromada" : "Chrome silver";
  }

  switch (finish) {
    case "metallic":
      return locale === "pt"
        ? `${base} metalizado`
        : `Metallic ${englishFinishSubject(base)}`;
    case "matte":
      return locale === "pt"
        ? `${base} fosco`
        : `Matte ${englishFinishSubject(base)}`;
    case "metalflake":
      return locale === "pt"
        ? `${base} metalflake`
        : `Metalflake ${englishFinishSubject(base)}`;
    case "chrome":
      return locale === "pt"
        ? `${base} cromado`
        : `Chrome ${englishFinishSubject(base)}`;
    case "spectraflame":
      return locale === "pt"
        ? `${base} spectraflame`
        : `Spectraflame ${englishFinishSubject(base)}`;
    case "clear":
      return locale === "pt"
        ? `${base} translúcido`
        : `Clear ${englishFinishSubject(base)}`;
    default:
      return base;
  }
}

/** Composed inline color phrase for public detail pages. */
export function formatComposedColor(
  locale: AppLocale,
  colorKey: string | null | undefined,
  colorFinish: string | null | undefined,
  colorKeySecondary?: string | null | undefined,
): string | null {
  const finish = colorFinish as CarColorFinish | null | undefined;
  const key = colorKey as CarColorKey | null | undefined;
  const secondary = colorKeySecondary as CarColorKey | null | undefined;

  if (finish === "clear" && !key) {
    return locale === "pt" ? "Translúcido" : "Clear";
  }

  if (!key && !finish) return null;

  if (key === "multicolor") {
    const base = colorKeyLabel(locale, "multicolor");
    return base ? applyFinishToPhrase(locale, base, finish, key) : null;
  }

  if (secondary && key) {
    const primary = colorKeyLabel(locale, key);
    const second = colorKeyLabel(locale, secondary);
    if (primary && second) {
      const base =
        locale === "pt"
          ? `${primary} e ${second} (dois tons)`
          : `${primary} and ${second} two-tone`;
      return applyFinishToPhrase(locale, base, finish, key);
    }
  }

  const base = key ? colorKeyLabel(locale, key) : null;
  if (!base) return null;

  return applyFinishToPhrase(locale, base, finish, key);
}

const FINISH_LABELS_EN: Record<CarColorFinish, string> = {
  metallic: "Metallic",
  matte: "Matte",
  metalflake: "Metalflake",
  chrome: "Chrome",
  spectraflame: "Spectraflame",
  clear: "Clear",
};

export function finishLabelEn(finish: string | null | undefined): string | null {
  if (!finish) return null;
  return FINISH_LABELS_EN[finish as CarColorFinish] ?? finish;
}

/** English-only label for admin UI. */
export function formatComposedColorEn(
  colorKey: string | null | undefined,
  colorFinish: string | null | undefined,
  colorKeySecondary?: string | null | undefined,
): string | null {
  return formatComposedColor("en", colorKey, colorFinish, colorKeySecondary);
}
