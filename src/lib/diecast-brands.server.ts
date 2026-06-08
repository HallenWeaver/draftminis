import { eq } from "drizzle-orm";
import { db } from "./db";
import { cars, collectionGroups, diecastBrands } from "./db/schema";
import {
  DIECAST_BRANDS_SEED,
  normalizeDiecastBrandName,
  sortDiecastBrands,
} from "./diecast-brands";

export async function listDiecastBrandNames(): Promise<string[]> {
  const rows = await db.select({ name: diecastBrands.name }).from(diecastBrands);
  const merged = new Set(rows.map((r) => r.name));
  for (const name of DIECAST_BRANDS_SEED) {
    merged.add(name);
  }
  return sortDiecastBrands([...merged]);
}

export async function isKnownDiecastBrand(name: string): Promise<boolean> {
  const normalized = normalizeDiecastBrandName(name);
  if (!normalized) return false;
  const row = await db.query.diecastBrands.findFirst({
    where: eq(diecastBrands.name, normalized),
  });
  return row != null;
}

export async function validateDiecastBrandForSave(
  brand: string,
): Promise<string | null> {
  const name = normalizeDiecastBrandName(brand);
  if (!name) return "Diecast brand is required";
  if (!(await isKnownDiecastBrand(name))) {
    return `Unknown diecast brand: ${name}. Add it on the dashboard first.`;
  }
  return null;
}

export async function addDiecastBrand(
  rawName: string,
): Promise<{ name: string } | { error: string }> {
  const name = normalizeDiecastBrandName(rawName);
  if (!name) return { error: "Brand name is required" };

  const existing = await db.query.diecastBrands.findFirst({
    where: eq(diecastBrands.name, name),
  });
  if (existing) return { error: "Brand already exists" };

  await db.insert(diecastBrands).values({ name });
  return { name };
}

export async function upsertDiecastBrandsFromNames(names: string[]) {
  const unique = [
    ...new Set(names.map(normalizeDiecastBrandName).filter(Boolean)),
  ];
  for (const name of unique) {
    await db.insert(diecastBrands).values({ name }).onConflictDoNothing();
  }
}

export async function syncDiecastBrandsFromCollection() {
  const fromCars = await db
    .selectDistinct({ name: cars.diecastBrand })
    .from(cars);
  const fromGroups = await db
    .selectDistinct({ name: collectionGroups.diecastBrand })
    .from(collectionGroups);
  await upsertDiecastBrandsFromNames([
    ...fromCars.map((r) => r.name),
    ...fromGroups.map((r) => r.name),
  ]);
}
