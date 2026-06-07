import { asc, eq, inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { cars, photos } from "@/lib/db/schema";
import { carToJson, getRandomCarIds } from "@/lib/cars";
import { jsonOk } from "@/lib/api";

const COOKIE_NAME = "featured_car_ids";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const FEATURED_COUNT = 10;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const refresh = searchParams.get("refresh") === "1";
  const cookieStore = await cookies();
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

  if (ids.length === 0 || refresh) {
    ids = await getRandomCarIds(FEATURED_COUNT);
  }

  if (ids.length === 0) {
    return jsonOk({ items: [] });
  }

  const rows = await db.select().from(cars).where(inArray(cars.id, ids));
  const existingIds = new Set(rows.map((r) => r.id));
  const ordered = ids.filter((id) => existingIds.has(id));
  if (ordered.length < FEATURED_COUNT && refresh) {
    const extra = await getRandomCarIds(FEATURED_COUNT - ordered.length);
    for (const id of extra) {
      if (!existingIds.has(id)) ordered.push(id);
    }
  }

  const items = [];
  for (const id of ordered.slice(0, FEATURED_COUNT)) {
    const car = rows.find((r) => r.id === id) ??
      (await db.query.cars.findFirst({ where: eq(cars.id, id) }));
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
