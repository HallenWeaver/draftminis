import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "./db";
import { photos } from "./db/schema";
import type { Photo } from "./db/schema";
import { getStorage } from "./storage/local-disk";
import { extFromMime, validateImageBuffer } from "./storage/validate";

export type PhotoOwner =
  | { kind: "car"; id: number }
  | { kind: "group"; id: number };

function ownerCondition(owner: PhotoOwner) {
  return owner.kind === "car"
    ? eq(photos.carId, owner.id)
    : eq(photos.groupId, owner.id);
}

export function mapPhotosToJson(photoRows: Photo[]) {
  const storage = getStorage();
  return photoRows.map((p) => ({
    id: p.id,
    storageKey: p.storageKey,
    thumbnailKey: p.thumbnailKey,
    sortOrder: p.sortOrder,
    url: storage.getUrl(p.storageKey),
    thumbnailUrl: p.thumbnailKey
      ? storage.getUrl(p.thumbnailKey)
      : storage.getUrl(p.storageKey),
  }));
}

export function photoWithUrls(photo: Photo) {
  const storage = getStorage();
  return {
    ...photo,
    url: storage.getUrl(photo.storageKey),
    thumbnailUrl: photo.thumbnailKey
      ? storage.getUrl(photo.thumbnailKey)
      : null,
  };
}

/** A bounded random sample of thumbnail URLs for the landing reels. */
export async function getReelPhotoUrls(limit = 18): Promise<string[]> {
  const rows = await db
    .select({
      thumbnailKey: photos.thumbnailKey,
      storageKey: photos.storageKey,
    })
    .from(photos)
    .orderBy(sql`RANDOM()`)
    .limit(limit);

  const storage = getStorage();
  return rows.map((row) => storage.getUrl(row.thumbnailKey ?? row.storageKey));
}

/** Lowest sortOrder photo per car id. */
export async function loadFirstPhotosByCarIds(carIds: number[]) {
  const map = new Map<number, Photo[]>();
  if (carIds.length === 0) return map;

  const rows = await db
    .select()
    .from(photos)
    .where(inArray(photos.carId, carIds))
    .orderBy(asc(photos.carId), asc(photos.sortOrder));

  for (const row of rows) {
    if (row.carId == null || map.has(row.carId)) continue;
    map.set(row.carId, [row]);
  }
  return map;
}

/** Lowest sortOrder photo per group id. */
export async function loadFirstPhotosByGroupIds(groupIds: number[]) {
  const map = new Map<number, Photo[]>();
  if (groupIds.length === 0) return map;

  const rows = await db
    .select()
    .from(photos)
    .where(inArray(photos.groupId, groupIds))
    .orderBy(asc(photos.groupId), asc(photos.sortOrder));

  for (const row of rows) {
    if (row.groupId == null || map.has(row.groupId)) continue;
    map.set(row.groupId, [row]);
  }
  return map;
}

export async function uploadPhoto(owner: PhotoOwner, file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateImageBuffer(buffer);
  if (!validation.valid || !validation.mime) {
    return {
      ok: false as const,
      error: validation.error ?? "Invalid image",
      status: 400 as const,
    };
  }

  const storage = getStorage();
  const ext = extFromMime(validation.mime);
  const { storageKey, thumbnailKey } = await storage.save(buffer, ext);

  const existing = await db.select().from(photos).where(ownerCondition(owner));
  const sortOrder = existing.length;

  const values =
    owner.kind === "car"
      ? { carId: owner.id, storageKey, thumbnailKey, sortOrder }
      : { groupId: owner.id, storageKey, thumbnailKey, sortOrder };

  const [photo] = await db.insert(photos).values(values).returning();
  return {
    ok: true as const,
    photo: {
      ...photo,
      url: storage.getUrl(storageKey),
      thumbnailUrl: storage.getUrl(thumbnailKey),
    },
    status: 201 as const,
  };
}

export async function deletePhoto(owner: PhotoOwner, photoId: number) {
  const photo = await db.query.photos.findFirst({
    where: and(eq(photos.id, photoId), ownerCondition(owner)),
  });
  if (!photo) return null;

  const storage = getStorage();
  await storage.delete(photo.storageKey);
  if (photo.thumbnailKey) await storage.delete(photo.thumbnailKey);
  await db.delete(photos).where(eq(photos.id, photoId));
  return { ok: true as const };
}

export async function reprocessPhotoForOwner(
  owner: PhotoOwner,
  photoId: number,
) {
  const photo = await db.query.photos.findFirst({
    where: and(eq(photos.id, photoId), ownerCondition(owner)),
  });
  if (!photo) return null;

  const storage = getStorage();
  await storage.reprocessPhoto(photo.storageKey, photo.thumbnailKey);
  return photoWithUrls(photo);
}

export async function reorderPhotos(owner: PhotoOwner, order: number[]) {
  for (let i = 0; i < order.length; i++) {
    await db
      .update(photos)
      .set({ sortOrder: i })
      .where(and(eq(photos.id, order[i]), ownerCondition(owner)));
  }

  return db
    .select()
    .from(photos)
    .where(ownerCondition(owner))
    .orderBy(asc(photos.sortOrder));
}
