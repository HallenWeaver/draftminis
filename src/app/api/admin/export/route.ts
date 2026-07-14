import { db } from "@/lib/db";
import {
  affiliateMetricSnapshots,
  affiliateProductReports,
  affiliateProducts,
  cars,
  collectionGroupCars,
  collectionGroups,
  photos,
} from "@/lib/db/schema";
import { jsonError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { EXPORT_SCHEMA_VERSION, type ExportPayload } from "@/lib/export";
import { getStorage } from "@/lib/storage/local-disk";

export async function POST() {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const allCars = await db.select().from(cars);
  const allGroups = await db.select().from(collectionGroups);
  const allLinks = await db.select().from(collectionGroupCars);
  const allPhotos = await db.select().from(photos);
  const allAffiliateProducts = await db.select().from(affiliateProducts);
  const allAffiliateSnapshots = await db.select().from(affiliateMetricSnapshots);
  const allAffiliateReports = await db.select().from(affiliateProductReports);

  const payload: ExportPayload = {
    schema_version: EXPORT_SCHEMA_VERSION,
    exported_at: new Date().toISOString(),
    cars: allCars,
    collection_groups: allGroups,
    collection_group_cars: allLinks.map((l) => ({
      group_id: l.groupId,
      car_id: l.carId,
    })),
    photos: allPhotos.map((p) => ({
      id: p.id,
      car_id: p.carId,
      group_id: p.groupId,
      storage_key: p.storageKey,
      thumbnail_key: p.thumbnailKey,
      sort_order: p.sortOrder,
    })),
    affiliate_products: allAffiliateProducts,
    affiliate_metric_snapshots: allAffiliateSnapshots,
    affiliate_product_reports: allAffiliateReports,
  };

  const storage = getStorage();
  const chunks: Buffer[] = [];
  const archiver = (await import("archiver")).default;

  await new Promise<void>((resolve, reject) => {
    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.on("data", (chunk: Buffer) => chunks.push(chunk));
    archive.on("end", () => resolve());
    archive.on("error", reject);

    archive.append(JSON.stringify(payload, null, 2), { name: "export.json" });

    void (async () => {
      for (const photo of allPhotos) {
        const buf = await storage.read(photo.storageKey);
        if (buf) archive.append(buf, { name: `images/${photo.storageKey}` });
        if (photo.thumbnailKey) {
          const thumb = await storage.read(photo.thumbnailKey);
          if (thumb) archive.append(thumb, { name: `images/${photo.thumbnailKey}` });
        }
      }
      await archive.finalize();
    })().catch(reject);
  });

  const buffer = Buffer.concat(chunks);

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="draftminis-backup-${Date.now()}.zip"`,
    },
  });
}
