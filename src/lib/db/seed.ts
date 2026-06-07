import { BODY_TYPES } from "../body-types";
import { db } from "./index";
import { bodyTypes } from "./schema";

async function seed() {
  for (const name of BODY_TYPES) {
    await db.insert(bodyTypes).values({ name }).onConflictDoNothing();
  }
  console.log("Seeded body types.");
}

seed().catch(console.error);
