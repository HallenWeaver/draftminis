import { DIECAST_BRANDS_SEED } from "../diecast-brands";
import { syncDiecastBrandsFromCollection } from "../diecast-brands.server";
import { BODY_TYPES } from "../body-types";
import { db } from "./index";
import { bodyTypes, diecastBrands } from "./schema";

async function seed() {
  for (const name of BODY_TYPES) {
    await db.insert(bodyTypes).values({ name }).onConflictDoNothing();
  }
  for (const name of DIECAST_BRANDS_SEED) {
    await db.insert(diecastBrands).values({ name }).onConflictDoNothing();
  }
  await syncDiecastBrandsFromCollection();
  console.log("Seeded body types and diecast brands.");
}

seed().catch(console.error);
