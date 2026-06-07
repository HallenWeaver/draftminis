import { db } from "./db";
import { bodyTypes } from "./db/schema";
import { BODY_TYPES, sortBodyTypes } from "./body-types";

export async function listBodyTypeNames(): Promise<string[]> {
  const rows = await db.select({ name: bodyTypes.name }).from(bodyTypes);
  const merged = new Set(rows.map((r) => r.name));
  for (const name of BODY_TYPES) {
    merged.add(name);
  }
  return sortBodyTypes([...merged]);
}
