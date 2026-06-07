import { and, asc, count, desc, eq, like } from "drizzle-orm";
import { db } from "./db";
import {
  cars,
  collectionGroupCars,
  collectionGroups,
  photos,
} from "./db/schema";
import { carToJson } from "./cars";
import { getStorage } from "./storage/local-disk";
import type { GroupType } from "./db/schema";

export function groupToJson(
  group: typeof collectionGroups.$inferSelect,
  groupPhotos: (typeof photos.$inferSelect)[] = [],
) {
  const storage = getStorage();
  return {
    id: group.id,
    name: group.name,
    groupType: group.groupType as GroupType,
    diecastBrand: group.diecastBrand,
    releaseYear: group.releaseYear,
    notes: group.notes,
    photos: groupPhotos.map((p) => ({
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

export async function getGroupWithDetails(id: number) {
  const group = await db.query.collectionGroups.findFirst({
    where: eq(collectionGroups.id, id),
  });
  if (!group) return null;
  const groupPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.groupId, id))
    .orderBy(asc(photos.sortOrder));
  const memberRows = await db
    .select({ car: cars })
    .from(collectionGroupCars)
    .innerJoin(cars, eq(collectionGroupCars.carId, cars.id))
    .where(eq(collectionGroupCars.groupId, id));
  const members = [];
  for (const { car } of memberRows) {
    const carPhotos = await db
      .select()
      .from(photos)
      .where(eq(photos.carId, car.id))
      .orderBy(asc(photos.sortOrder))
      .limit(1);
    members.push(carToJson(car, carPhotos));
  }
  return { ...groupToJson(group, groupPhotos), cars: members };
}

export function buildGroupFilters(searchParams: URLSearchParams) {
  const conditions = [];
  const groupType = searchParams.get("group_type");
  const brand = searchParams.get("diecast_brand");
  const name = searchParams.get("name");
  const releaseYear = searchParams.get("release_year");

  if (groupType)
    conditions.push(eq(collectionGroups.groupType, groupType as GroupType));
  if (brand) conditions.push(eq(collectionGroups.diecastBrand, brand));
  if (name) conditions.push(like(collectionGroups.name, `%${name}%`));
  if (releaseYear)
    conditions.push(
      eq(collectionGroups.releaseYear, parseInt(releaseYear, 10)),
    );

  return conditions.length ? and(...conditions) : undefined;
}

export async function listGroupsPaginated(
  searchParams: URLSearchParams,
  offset: number,
  limit: number,
) {
  const where = buildGroupFilters(searchParams);
  const [{ total }] = await db
    .select({ total: count() })
    .from(collectionGroups)
    .where(where);
  const rows = await db
    .select()
    .from(collectionGroups)
    .where(where)
    .orderBy(desc(collectionGroups.releaseYear), asc(collectionGroups.name))
    .limit(limit)
    .offset(offset);

  const items = [];
  for (const group of rows) {
    const groupPhotos = await db
      .select()
      .from(photos)
      .where(eq(photos.groupId, group.id))
      .orderBy(asc(photos.sortOrder))
      .limit(1);
    items.push(groupToJson(group, groupPhotos));
  }
  return { items, total };
}

export async function deleteGroupFully(id: number) {
  const storage = getStorage();
  const groupPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.groupId, id));
  for (const p of groupPhotos) {
    await storage.delete(p.storageKey);
    if (p.thumbnailKey) await storage.delete(p.thumbnailKey);
  }
  await db.delete(collectionGroups).where(eq(collectionGroups.id, id));
}
