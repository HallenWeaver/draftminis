import { db } from "./index";
import { bodyTypes } from "./schema";

const BODY_TYPES = [
  "Coupe",
  "Sedan",
  "SUV",
  "Truck",
  "Van",
  "Convertible",
  "Other",
];

async function seed() {
  for (const name of BODY_TYPES) {
    await db.insert(bodyTypes).values({ name }).onConflictDoNothing();
  }
  console.log("Seeded body types.");
}

seed().catch(console.error);
