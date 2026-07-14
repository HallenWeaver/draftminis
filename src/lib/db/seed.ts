import { AFFILIATE_PLATFORM_SEED } from "../affiliate/constants";
import { BODY_TYPES } from "../body-types";
import { CAR_COLOR_KEYS } from "../car-colors";
import { DIECAST_BRANDS_SEED } from "../diecast-brands";
import { syncDiecastBrandsFromCollection } from "../diecast-brands.server";
import { db } from "./index";
import { affiliatePlatforms, bodyTypes, carColors, diecastBrands } from "./schema";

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
  for (const platform of AFFILIATE_PLATFORM_SEED) {
    await db
      .insert(affiliatePlatforms)
      .values({ key: platform.key, name: platform.name })
      .onConflictDoNothing();
  }
  await syncDiecastBrandsFromCollection();
  console.log("Seeded body types, diecast brands, car colors, and affiliate platforms.");
}

seed().catch(console.error);
