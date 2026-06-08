import { eq } from "drizzle-orm";
import { db } from "./db";
import { carColors, cars } from "./db/schema";
import { parseLegacyColorString } from "./car-colors-legacy";
import {
  CAR_COLOR_KEYS,
  type CarColorFinish,
  type CarColorKey,
  isCarColorFinish,
  isCarColorKey,
  normalizeColorName,
  sortCarColorKeys,
} from "./car-colors";

export async function listCarColorKeys(): Promise<CarColorKey[]> {
  const rows = await db.select({ key: carColors.key }).from(carColors);
  const merged = new Set(rows.map((r) => r.key));
  for (const key of CAR_COLOR_KEYS) {
    merged.add(key);
  }
  return sortCarColorKeys([...merged]);
}

export async function validateCarColorForSave(
  colorKey: string | null | undefined,
  colorFinish: string | null | undefined,
  colorKeySecondary?: string | null | undefined,
): Promise<string | null> {
  const finish = colorFinish?.trim() || null;
  const key = colorKey?.trim() || null;
  const secondary = colorKeySecondary?.trim() || null;

  if (finish && !isCarColorFinish(finish)) {
    return `Unknown finish: ${finish}`;
  }

  if (finish === "clear" && !key) {
    return null;
  }

  if (!key && !finish && !secondary) {
    return null;
  }

  if (secondary && !key) {
    return "Primary color is required when secondary color is set";
  }

  if (!key) {
    return "Color is required unless finish is Clear";
  }

  if (!isKnownCarColorKey(key)) {
    return `Unknown color: ${key}`;
  }

  if (key === "multicolor" && secondary) {
    return "Secondary color is not allowed when primary is Multicolor";
  }

  if (secondary) {
    if (secondary === key) {
      return "Secondary color must differ from primary";
    }
    if (secondary === "multicolor") {
      return "Secondary color cannot be Multicolor";
    }
    if (!isKnownCarColorKey(secondary)) {
      return `Unknown secondary color: ${secondary}`;
    }
  }

  return null;
}

export function isKnownCarColorKey(key: string): key is CarColorKey {
  return isCarColorKey(key);
}

export async function listDistinctColorFinishesInCollection(): Promise<
  CarColorFinish[]
> {
  const rows = await db
    .selectDistinct({ finish: cars.colorFinish })
    .from(cars);
  return rows
    .map((r) => r.finish)
    .filter((f): f is CarColorFinish => !!f && isCarColorFinish(f))
    .sort();
}

export function normalizeCarColorFields(input: {
  colorKey?: string | null;
  colorKeySecondary?: string | null;
  colorFinish?: string | null;
  colorName?: string | null;
}) {
  const colorFinish = input.colorFinish?.trim() || null;
  const colorKey = input.colorKey?.trim() || null;
  let colorKeySecondary = input.colorKeySecondary?.trim() || null;
  const colorName = normalizeColorName(input.colorName);

  if (!colorKey || colorKey === "multicolor") {
    colorKeySecondary = null;
  } else if (colorKeySecondary === colorKey) {
    colorKeySecondary = null;
  }

  return {
    colorKey: colorKey || null,
    colorKeySecondary: colorKeySecondary || null,
    colorFinish: colorFinish as CarColorFinish | null,
    colorName,
  };
}

export async function listDistinctColorKeysInCollection(): Promise<
  CarColorKey[]
> {
  const rows = await db
    .selectDistinct({ key: cars.colorKey })
    .from(cars);
  return sortCarColorKeys(
    rows.map((r) => r.key).filter((k): k is string => !!k),
  );
}

export function resolveImportCarColor(car: {
  colorKey?: string | null;
  colorKeySecondary?: string | null;
  colorFinish?: string | null;
  colorName?: string | null;
  color?: string | null;
}) {
  const hasStructuredFields =
    car.colorKey !== undefined ||
    car.colorKeySecondary !== undefined ||
    car.colorFinish !== undefined ||
    car.colorName !== undefined;

  if (hasStructuredFields) {
    const normalized = normalizeCarColorFields({
      colorKey: car.colorKey,
      colorKeySecondary: car.colorKeySecondary,
      colorFinish: car.colorFinish,
      colorName: car.colorName,
    });
    const empty =
      !normalized.colorKey &&
      !normalized.colorKeySecondary &&
      !normalized.colorFinish &&
      !normalized.colorName;
    if (empty && car.color) {
      return normalizeCarColorFields(parseLegacyColorString(car.color));
    }
    return normalized;
  }

  if (car.color) {
    return normalizeCarColorFields(parseLegacyColorString(car.color));
  }

  return normalizeCarColorFields({});
}
