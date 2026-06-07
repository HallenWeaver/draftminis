import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { bodyTypes, cars, collectionGroups } from "@/lib/db/schema";
import { jsonOk } from "@/lib/api";
import { sortBodyTypes } from "@/lib/body-types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "cars";

  if (type === "groups") {
    const brands = await db
      .selectDistinct({ value: collectionGroups.diecastBrand })
      .from(collectionGroups);
    return jsonOk({
      diecastBrands: brands.map((b) => b.value).filter(Boolean),
      groupTypes: ["pack", "bundle", "theme_set"],
    });
  }

  const brands = await db
    .selectDistinct({ value: cars.diecastBrand })
    .from(cars);
  const makes = await db.selectDistinct({ value: cars.make }).from(cars);
  const series = await db
    .selectDistinct({ value: cars.productSeries })
    .from(cars)
    .where(sql`${cars.productSeries} IS NOT NULL`);
  const colors = await db
    .selectDistinct({ value: cars.color })
    .from(cars)
    .where(sql`${cars.color} IS NOT NULL`);
  const bodies = await db.select().from(bodyTypes);

  return jsonOk({
    diecastBrands: brands.map((b) => b.value).filter(Boolean),
    makes: makes.map((m) => m.value).filter(Boolean),
    productSeries: series.map((s) => s.value).filter(Boolean),
    colors: colors.map((c) => c.value).filter(Boolean),
    bodyTypes: sortBodyTypes(bodies.map((b) => b.name)),
  });
}
