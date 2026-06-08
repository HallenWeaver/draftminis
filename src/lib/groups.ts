import { and, asc, count, desc, eq, like } from "drizzle-orm";
import { cache } from "react";
import { db } from "./db";
import {
  cars,
  collectionGroupCars,
  collectionGroups,
  photos,
} from "./db/schema";
import { carToJson } from "./cars";
import type { GroupType } from "./db/schema";
import {
  loadFirstPhotosByCarIds,
  loadFirstPhotosByGroupIds,
  mapPhotosToJson,
} from "./photos";
import { getStorage } from "./storage/local-disk";

export { GROUP_TYPE_LABELS, groupTypeLabel } from "./group-types";

export function groupToJson(
  group: typeof collectionGroups.$inferSelect,
  groupPhotos: (typeof photos.$inferSelect)[] = [],
) {
  return {
    id: group.id,
    name: group.name,
    groupType: group.groupType as GroupType,
    diecastBrand: group.diecastBrand,
    releaseYear: group.releaseYear,
    notes: group.notes,
    photos: mapPhotosToJson(groupPhotos),
  };
}

export const getGroupWithDetails = cache(async (id: number) => {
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

  const carIds = memberRows.map(({ car }) => car.id);
  const photoMap = await loadFirstPhotosByCarIds(carIds);
  const members = memberRows.map(({ car }) =>
    carToJson(car, photoMap.get(car.id) ?? []),
  );

  return { ...groupToJson(group, groupPhotos), cars: members };
});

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

  const photoMap = await loadFirstPhotosByGroupIds(rows.map((g) => g.id));
  const items = rows.map((group) =>
    groupToJson(group, photoMap.get(group.id) ?? []),
  );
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
