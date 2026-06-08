/** Default vocabulary seeded into `diecast_brands`. */
export const DIECAST_BRANDS_SEED = [
  "Hot Wheels",
  "Matchbox",
  "Maisto",
  "Majorette",
  "Pop Race",
  "Mini GT",
  "Tarmac Works",
] as const;

const ORDER = new Map(DIECAST_BRANDS_SEED.map((name, index) => [name, index]));

export function normalizeDiecastBrandName(
  value: string | null | undefined,
): string {
  if (value == null) return "";
  return value.trim();
}

export function sortDiecastBrands(names: string[]): string[] {
  return [...names].sort(
    (a, b) =>
      (ORDER.get(a as (typeof DIECAST_BRANDS_SEED)[number]) ?? 999) -
        (ORDER.get(b as (typeof DIECAST_BRANDS_SEED)[number]) ?? 999) ||
      a.localeCompare(b),
  );
}
