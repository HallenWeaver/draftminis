import { unstable_cache } from "next/cache";
import { count, sql } from "drizzle-orm";
import { db } from "./db";
import { cars } from "./db/schema";

async function fetchCollectionStats() {
  try {
    const [{ carCount }] = await db.select({ carCount: count() }).from(cars);
    const [{ brandCount }] = await db
      .select({ brandCount: sql<number>`count(distinct ${cars.diecastBrand})` })
      .from(cars);

    return {
      carCount,
      brandCount: Number(brandCount),
    };
  } catch {
    return { carCount: 0, brandCount: 0 };
  }
}

export const getCollectionStats = unstable_cache(
  fetchCollectionStats,
  ["collection-stats"],
  { revalidate: 3600 },
);
