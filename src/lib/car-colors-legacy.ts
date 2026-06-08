import { CAR_COLOR_KEYS, type CarColorFinish } from "./car-colors";

const LEGACY_COLOR_TO_KEY: Record<string, string> = {
  black: "black",
  preto: "black",
  gray: "gray",
  grey: "gray",
  cinza: "gray",
  white: "white",
  branco: "white",
  silver: "silver",
  prata: "silver",
  red: "red",
  vermelho: "red",
  orange: "orange",
  laranja: "orange",
  yellow: "yellow",
  amarelo: "yellow",
  gold: "gold",
  dourado: "gold",
  green: "green",
  verde: "green",
  teal: "teal",
  blue: "blue",
  azul: "blue",
  purple: "purple",
  roxo: "purple",
  pink: "pink",
  rosa: "pink",
  brown: "brown",
  marrom: "brown",
  beige: "beige",
  bege: "beige",
  zamac: "zamac",
  ivory: "ivory",
  marfim: "ivory",
  multicolor: "multicolor",
  multicolorido: "multicolor",
};

/** Map legacy free-text `color` values to structured fields. */
export function parseLegacyColorString(raw: string): {
  colorKey: string | null;
  colorFinish: CarColorFinish | null;
  colorName: string | null;
} {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  let colorKey: string | null = null;
  let colorFinish: CarColorFinish | null = null;
  let colorName: string | null = null;

  if (lower.includes("multicolor") || lower.includes("multicolorido")) {
    colorKey = "multicolor";
  } else if (lower.includes("spectraflame")) {
    colorFinish = "spectraflame";
    for (const [token, key] of Object.entries(LEGACY_COLOR_TO_KEY)) {
      if (lower.includes(token)) {
        colorKey = key;
        break;
      }
    }
  } else if (lower.includes("zamac")) {
    colorKey = "zamac";
  } else if (lower.includes("chrome")) {
    colorFinish = "chrome";
    colorKey =
      lower.includes("silver") || lower.includes("prata")
        ? "silver"
        : (LEGACY_COLOR_TO_KEY[lower] ?? null);
  } else if (lower.includes("metalflake")) {
    colorFinish = "metalflake";
    colorKey =
      LEGACY_COLOR_TO_KEY[lower.replace(/metalflake/g, "").trim()] ??
      LEGACY_COLOR_TO_KEY[lower] ??
      null;
  } else if (lower.includes("matte") || lower.includes("fosco")) {
    colorFinish = "matte";
    const stripped = lower.replace(/matte|fosco/g, "").trim();
    colorKey =
      LEGACY_COLOR_TO_KEY[stripped] ?? LEGACY_COLOR_TO_KEY[lower] ?? null;
  } else if (lower.includes("metallic") || lower.includes("metalizado")) {
    colorFinish = "metallic";
    const stripped = lower.replace(/metallic|metalizado/g, "").trim();
    colorKey =
      LEGACY_COLOR_TO_KEY[stripped] ?? LEGACY_COLOR_TO_KEY[lower] ?? null;
  } else if (
    lower === "clear" ||
    lower === "translúcido" ||
    lower === "translucido"
  ) {
    colorFinish = "clear";
  } else {
    colorKey = LEGACY_COLOR_TO_KEY[lower] ?? null;
    if (!colorKey) colorName = trimmed;
  }

  if (
    colorKey &&
    !CAR_COLOR_KEYS.includes(colorKey as (typeof CAR_COLOR_KEYS)[number])
  ) {
    colorKey = null;
    colorName = colorName ?? trimmed;
  }

  return { colorKey, colorFinish, colorName };
}
