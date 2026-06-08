import { count, sql } from "drizzle-orm";
import { db } from "./db";
import { cars } from "./db/schema";

export async function getCollectionStats() {
  const [{ carCount }] = await db.select({ carCount: count() }).from(cars);
  const [{ brandCount }] = await db
    .select({ brandCount: sql<number>`count(distinct ${cars.diecastBrand})` })
    .from(cars);

  return {
    carCount,
    brandCount: Number(brandCount),
  };
}
