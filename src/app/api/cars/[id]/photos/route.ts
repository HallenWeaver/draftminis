import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars, photos } from "@/lib/db/schema";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getStorage } from "@/lib/storage/local-disk";
import { extFromMime, validateImageBuffer } from "@/lib/storage/validate";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const carId = parseInt(id, 10);
  const car = await db.query.cars.findFirst({ where: eq(cars.id, carId) });
  if (!car) return jsonError("Car not found", 404);

  const form = await req.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return jsonError("No file provided", 400);
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateImageBuffer(buffer);
  if (!validation.valid || !validation.mime) {
    return jsonError(validation.error ?? "Invalid image", 400);
  }

  const storage = getStorage();
  const ext = extFromMime(validation.mime);
  const { storageKey, thumbnailKey } = await storage.save(buffer, ext);

  const existing = await db
    .select()
    .from(photos)
    .where(eq(photos.carId, carId));
  const sortOrder = existing.length;

  const [photo] = await db
    .insert(photos)
    .values({ carId, storageKey, thumbnailKey, sortOrder })
    .returning();

  return jsonOk(
    {
      ...photo,
      url: storage.getUrl(storageKey),
      thumbnailUrl: storage.getUrl(thumbnailKey),
    },
    { status: 201 },
  );
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const carId = parseInt(id, 10);
  const body = await req.json();
  const order: number[] = body.sortOrder;
  if (!Array.isArray(order)) return jsonError("sortOrder array required", 400);

  for (let i = 0; i < order.length; i++) {
    await db
      .update(photos)
      .set({ sortOrder: i })
      .where(eq(photos.id, order[i]));
  }

  const updated = await db
    .select()
    .from(photos)
    .where(eq(photos.carId, carId))
    .orderBy(asc(photos.sortOrder));
  return jsonOk(updated);
}

export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { searchParams } = new URL(req.url);
  const photoId = parseInt(searchParams.get("photoId") ?? "", 10);
  if (Number.isNaN(photoId)) return jsonError("photoId required", 400);

  const photo = await db.query.photos.findFirst({
    where: eq(photos.id, photoId),
  });
  if (!photo) return jsonError("Not found", 404);

  const storage = getStorage();
  await storage.delete(photo.storageKey);
  if (photo.thumbnailKey) await storage.delete(photo.thumbnailKey);
  await db.delete(photos).where(eq(photos.id, photoId));
  return jsonOk({ ok: true });
}
