import { unzipSync } from "fflate";
import { db, sqlite } from "./db";
import {
  cars,
  collectionGroupCars,
  collectionGroups,
  photos,
} from "./db/schema";
import {
  resolveImportCarColor,
  validateCarColorForSave,
} from "./car-colors.server";
import { exportPayloadSchema, type ExportPayload } from "./export";
import { getStorage } from "./storage/local-disk";
import { upsertDiecastBrandsFromNames } from "./diecast-brands.server";

export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

export type ParsedBackup = {
  payload: ExportPayload;
  files: Map<string, Buffer>;
};

export async function parseBackupZip(buffer: Buffer): Promise<ParsedBackup> {
  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(new Uint8Array(buffer));
  } catch {
    throw new ImportError("Invalid or corrupted backup ZIP");
  }

  const files = new Map<string, Buffer>();
  for (const [path, data] of Object.entries(unzipped)) {
    files.set(path.replace(/\\/g, "/"), Buffer.from(data));
  }

  const exportJson = files.get("export.json");
  if (!exportJson) {
    throw new ImportError("Missing export.json in backup ZIP");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(exportJson.toString("utf-8"));
  } catch {
    throw new ImportError("export.json is not valid JSON");
  }

  const result = exportPayloadSchema.safeParse(parsed);
  if (!result.success) {
    throw new ImportError(`Invalid export.json: ${result.error.message}`);
  }

  const payload = result.data;
  for (const photo of payload.photos) {
    if (!files.has(`images/${photo.storage_key}`)) {
      throw new ImportError(`Missing image file: ${photo.storage_key}`);
    }
    if (
      photo.thumbnail_key &&
      !files.has(`images/${photo.thumbnail_key}`)
    ) {
      throw new ImportError(`Missing thumbnail file: ${photo.thumbnail_key}`);
    }
  }

  return { payload, files };
}

function resetAutoIncrement(table: "cars" | "collection_groups" | "photos") {
  const row = sqlite
    .prepare(`SELECT MAX(id) AS maxId FROM ${table}`)
    .get() as { maxId: number | null };
  const maxId = row.maxId ?? 0;
  sqlite.prepare("DELETE FROM sqlite_sequence WHERE name = ?").run(table);
  if (maxId > 0) {
    sqlite
      .prepare("INSERT INTO sqlite_sequence (name, seq) VALUES (?, ?)")
      .run(table, maxId);
  }
}

export type RestoreSummary = {
  cars: number;
  groups: number;
  photos: number;
};

export async function restoreBackup(buffer: Buffer): Promise<RestoreSummary> {
  const { payload, files } = await parseBackupZip(buffer);
  const storage = getStorage();
  const now = new Date().toISOString();

  await upsertDiecastBrandsFromNames([
    ...payload.cars.map((c) => c.diecastBrand),
    ...payload.collection_groups.map((g) => g.diecastBrand),
  ]);

  for (const car of payload.cars) {
    const colors = resolveImportCarColor(car);
    const colorError = await validateCarColorForSave(
      colors.colorKey,
      colors.colorFinish,
      colors.colorKeySecondary,
    );
    if (colorError) {
      throw new ImportError(
        `Car ${car.id} (${car.make} ${car.model}): ${colorError}`,
      );
    }
  }

  const existingPhotos = await db.select().from(photos);
  for (const photo of existingPhotos) {
    await storage.delete(photo.storageKey);
    if (photo.thumbnailKey) await storage.delete(photo.thumbnailKey);
  }

  await db.transaction(async (tx) => {
    await tx.delete(collectionGroupCars);
    await tx.delete(photos);
    await tx.delete(collectionGroups);
    await tx.delete(cars);

    if (payload.cars.length > 0) {
      await tx.insert(cars).values(
        payload.cars.map((car) => {
          const colors = resolveImportCarColor(car);
          return {
            id: car.id,
            diecastBrand: car.diecastBrand,
            make: car.make,
            model: car.model,
            bodyType: car.bodyType ?? null,
            colorKey: colors.colorKey,
            colorKeySecondary: colors.colorKeySecondary,
            colorFinish: colors.colorFinish,
            colorName: colors.colorName,
            productSeries: car.productSeries ?? null,
            releaseYear: car.releaseYear ?? null,
            acquiredYear: car.acquiredYear ?? null,
            scale: car.scale ?? null,
            castingName: car.castingName ?? null,
            notes: car.notes ?? null,
            createdAt: car.createdAt ?? now,
            updatedAt: car.updatedAt ?? now,
          };
        }),
      );
    }

    if (payload.collection_groups.length > 0) {
      await tx.insert(collectionGroups).values(
        payload.collection_groups.map((group) => ({
          id: group.id,
          name: group.name,
          groupType: group.groupType,
          diecastBrand: group.diecastBrand,
          releaseYear: group.releaseYear ?? null,
          notes: group.notes ?? null,
          createdAt: group.createdAt ?? now,
          updatedAt: group.updatedAt ?? now,
        })),
      );
    }

    if (payload.collection_group_cars.length > 0) {
      await tx.insert(collectionGroupCars).values(
        payload.collection_group_cars.map((link) => ({
          groupId: link.group_id,
          carId: link.car_id,
        })),
      );
    }

    if (payload.photos.length > 0) {
      await tx.insert(photos).values(
        payload.photos.map((photo) => ({
          id: photo.id,
          carId: photo.car_id,
          groupId: photo.group_id,
          storageKey: photo.storage_key,
          thumbnailKey: photo.thumbnail_key,
          sortOrder: photo.sort_order,
          createdAt: now,
        })),
      );
    }
  });

  resetAutoIncrement("cars");
  resetAutoIncrement("collection_groups");
  resetAutoIncrement("photos");

  for (const photo of payload.photos) {
    const main = files.get(`images/${photo.storage_key}`);
    if (!main) {
      throw new ImportError(`Missing image file: ${photo.storage_key}`);
    }
    await storage.writeRaw(photo.storage_key, main);
    if (photo.thumbnail_key) {
      const thumb = files.get(`images/${photo.thumbnail_key}`);
      if (!thumb) {
        throw new ImportError(`Missing thumbnail file: ${photo.thumbnail_key}`);
      }
      await storage.writeRaw(photo.thumbnail_key, thumb);
    }
  }

  return {
    cars: payload.cars.length,
    groups: payload.collection_groups.length,
    photos: payload.photos.length,
  };
}
