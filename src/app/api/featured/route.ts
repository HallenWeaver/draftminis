import { inArray } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { carToJson, getAllCarIds, getRandomCarIds } from "@/lib/cars";
import { jsonOk } from "@/lib/api";
import { loadFirstPhotosByCarIds } from "@/lib/photos";

export const dynamic = "force-dynamic";

const COOKIE_NAME = "featured_car_ids";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const FEATURED_COUNT = 10;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const refresh = searchParams.get("refresh") === "1";
  const cookieStore = await cookies();

  const allCarIds = await getAllCarIds();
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

  const displayIds = ids.slice(0, FEATURED_COUNT);
  const rows = await db.select().from(cars).where(inArray(cars.id, displayIds));
  const rowById = new Map(rows.map((r) => [r.id, r]));
  const photoMap = await loadFirstPhotosByCarIds(displayIds);

  const items = [];
  for (const id of displayIds) {
    const car = rowById.get(id);
    if (!car) continue;
    items.push(carToJson(car, photoMap.get(car.id) ?? []));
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
