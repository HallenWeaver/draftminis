import { and, asc, count, desc, eq, like, or, sql } from "drizzle-orm";
import { db } from "./db";
import { cars, collectionGroupCars, collectionGroups, photos } from "./db/schema";
import { getStorage } from "./storage/local-disk";

export function normalizeColor(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export function carToJson(
  car: typeof cars.$inferSelect,
  carPhotos: (typeof photos.$inferSelect)[] = [],
) {
  const storage = getStorage();
  return {
    id: car.id,
    diecastBrand: car.diecastBrand,
    make: car.make,
    model: car.model,
    bodyType: car.bodyType,
    color: car.color,
    productSeries: car.productSeries,
    releaseYear: car.releaseYear,
    acquiredYear: car.acquiredYear,
    scale: car.scale,
    castingName: car.castingName,
    notes: car.notes,
    photos: carPhotos.map((p) => ({
      id: p.id,
      storageKey: p.storageKey,
      thumbnailKey: p.thumbnailKey,
      sortOrder: p.sortOrder,
      url: storage.getUrl(p.storageKey),
      thumbnailUrl: p.thumbnailKey
        ? storage.getUrl(p.thumbnailKey)
        : storage.getUrl(p.storageKey),
    })),
  };
}

export async function getCarWithPhotos(id: number) {
  const car = await db.query.cars.findFirst({ where: eq(cars.id, id) });
  if (!car) return null;
  const carPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.carId, id))
    .orderBy(asc(photos.sortOrder));
  const groups = await db
    .select({
      id: collectionGroups.id,
      name: collectionGroups.name,
      groupType: collectionGroups.groupType,
    })
    .from(collectionGroupCars)
    .innerJoin(
      collectionGroups,
      eq(collectionGroupCars.groupId, collectionGroups.id),
    )
    .where(eq(collectionGroupCars.carId, id));
  return { ...carToJson(car, carPhotos), groups };
}

export async function deleteCarFully(id: number) {
  const storage = getStorage();
  const carPhotos = await db.select().from(photos).where(eq(photos.carId, id));
  for (const p of carPhotos) {
    await storage.delete(p.storageKey);
    if (p.thumbnailKey) await storage.delete(p.thumbnailKey);
  }
  await db.delete(cars).where(eq(cars.id, id));
}

export function buildCarFilters(searchParams: URLSearchParams) {
  const conditions = [];
  const query = searchParams.get("q")?.trim();
  const brand = searchParams.get("diecast_brand");
  const make = searchParams.get("make");
  const model = searchParams.get("model");
  const bodyType = searchParams.get("body_type");
  const color = searchParams.get("color");
  const productSeries = searchParams.get("product_series");
  const releaseYear = searchParams.get("release_year");
  const acquiredYear = searchParams.get("acquired_year");

  if (query) {
    const pattern = `%${query}%`;
    conditions.push(
      or(
        like(cars.diecastBrand, pattern),
        like(cars.make, pattern),
        like(cars.model, pattern),
        like(cars.productSeries, pattern),
        like(cars.color, pattern),
        like(cars.castingName, pattern),
        like(cars.bodyType, pattern),
      ),
    );
  }
  if (brand) conditions.push(eq(cars.diecastBrand, brand));
  if (make) conditions.push(eq(cars.make, make));
  if (model) conditions.push(like(cars.model, `%${model}%`));
  if (bodyType) conditions.push(eq(cars.bodyType, bodyType));
  if (color) conditions.push(eq(cars.color, color));
  if (productSeries) conditions.push(eq(cars.productSeries, productSeries));
  if (releaseYear)
    conditions.push(eq(cars.releaseYear, parseInt(releaseYear, 10)));
  if (acquiredYear)
    conditions.push(eq(cars.acquiredYear, parseInt(acquiredYear, 10)));

  return conditions.length ? and(...conditions) : undefined;
}

export function carSortOrder(sort: string | null) {
  switch (sort) {
    case "make_asc":
      return [asc(cars.make), asc(cars.model)];
    case "brand_asc":
      return [asc(cars.diecastBrand), asc(cars.make)];
    case "release_year_asc":
      return [asc(cars.releaseYear)];
    case "recent":
      return [desc(cars.createdAt)];
    case "updated":
      return [desc(cars.updatedAt)];
    case "release_year_desc":
    default:
      return [desc(cars.releaseYear), asc(cars.make)];
  }
}

export async function listCarsPaginated(
  searchParams: URLSearchParams,
  offset: number,
  limit: number,
) {
  const where = buildCarFilters(searchParams);
  const sort = searchParams.get("sort");
  const [{ total }] = await db
    .select({ total: count() })
    .from(cars)
    .where(where);
  const rows = await db
    .select()
    .from(cars)
    .where(where)
    .orderBy(...carSortOrder(sort))
    .limit(limit)
    .offset(offset);

  const result = [];
  for (const car of rows) {
    const carPhotos = await db
      .select()
      .from(photos)
      .where(eq(photos.carId, car.id))
      .orderBy(asc(photos.sortOrder))
      .limit(1);
    result.push(carToJson(car, carPhotos));
  }
  return { items: result, total };
}

export async function getRandomCarIds(count: number): Promise<number[]> {
  const rows = await db
    .select({ id: cars.id })
    .from(cars)
    .orderBy(sql`RANDOM()`)
    .limit(count);
  return rows.map((r) => r.id);
}
