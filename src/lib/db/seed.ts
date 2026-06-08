import { BODY_TYPES } from "../body-types";
import { CAR_COLOR_KEYS } from "../car-colors";
import { DIECAST_BRANDS_SEED } from "../diecast-brands";
import { syncDiecastBrandsFromCollection } from "../diecast-brands.server";
import { db } from "./index";
import { bodyTypes, carColors, diecastBrands } from "./schema";

async function seed() {
  for (const name of BODY_TYPES) {
    await db.insert(bodyTypes).values({ name }).onConflictDoNothing();
  }
  for (const name of DIECAST_BRANDS_SEED) {
    await db.insert(diecastBrands).values({ name }).onConflictDoNothing();
  }
  for (const key of CAR_COLOR_KEYS) {
    await db.insert(carColors).values({ key }).onConflictDoNothing();
  }
  await syncDiecastBrandsFromCollection();
  console.log("Seeded body types, diecast brands, and car colors.");
}

seed().catch(console.error);
