/** Canonical body type vocabulary (seeded into `body_types`). */
export const BODY_TYPES = [
  "Coupe",
  "Sedan",
  "Hatchback",
  "Fastback",
  "Wagon",
  "Convertible",
  "Roadster",
  "Targa",
  "SUV",
  "Crossover",
  "Truck",
  "Pickup",
  "Van",
  "Limousine",
  "Hot Rod",
  "Off-road",
  "Bus",
  "Motorcycle",
  "Other",
] as const;

const ORDER = new Map(BODY_TYPES.map((name, index) => [name, index]));

export function sortBodyTypes(names: string[]): string[] {
  return [...names].sort(
    (a, b) =>
      (ORDER.get(a as (typeof BODY_TYPES)[number]) ?? 999) -
      (ORDER.get(b as (typeof BODY_TYPES)[number]) ?? 999),
  );
}
