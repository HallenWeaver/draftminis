import { asc, eq, inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { cars, photos } from "@/lib/db/schema";
import { carToJson, getRandomCarIds } from "@/lib/cars";
import { jsonOk } from "@/lib/api";

export const dynamic = "force-dynamic";

const COOKIE_NAME = "featured_car_ids";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const FEATURED_COUNT = 10;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const refresh = searchParams.get("refresh") === "1";
  const cookieStore = await cookies();

  const allRows = await db.select({ id: cars.id }).from(cars);
  const allCarIds = allRows.map((r) => r.id);
  const cap = Math.min(FEATURED_COUNT, allCarIds.length);

  if (allCarIds.length === 0) {
    return jsonOk({ items: [] });
  }

  let ids: number[] = [];

  if (!refresh) {
    const raw = cookieStore.get(COOKIE_NAME)?.value;
    if (raw) {
      ids = raw
        .split(",")
        .map((s) => parseInt(s, 10))
        .filter((n) => !Number.isNaN(n));
    }
  }

  const existingSet = new Set(allCarIds);
  ids = ids.filter((id) => existingSet.has(id));

  if (refresh || ids.length === 0) {
    ids = await getRandomCarIds(cap);
  } else {
    // Include cars added since the cookie was set (without reshuffling the rest).
    const featured = new Set(ids);
    for (const id of allCarIds) {
      if (!featured.has(id) && ids.length < cap) {
        ids.push(id);
      }
    }
  }

  if (ids.length === 0) {
    return jsonOk({ items: [] });
  }

  const rows = await db.select().from(cars).where(inArray(cars.id, ids));
  const rowById = new Map(rows.map((r) => [r.id, r]));

  const items = [];
  for (const id of ids.slice(0, FEATURED_COUNT)) {
    const car = rowById.get(id);
    if (!car) continue;
    const carPhotos = await db
      .select()
      .from(photos)
      .where(eq(photos.carId, car.id))
      .orderBy(asc(photos.sortOrder))
      .limit(1);
    items.push(carToJson(car, carPhotos));
  }

  const response = jsonOk({ items });
  if (items.length > 0) {
    response.cookies.set(COOKIE_NAME, items.map((i) => i.id).join(","), {
      maxAge: COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
    });
  }
  return response;
}
