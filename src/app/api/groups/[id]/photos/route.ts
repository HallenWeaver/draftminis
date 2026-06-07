import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { collectionGroups, photos } from "@/lib/db/schema";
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
  const groupId = parseInt(id, 10);
  const group = await db.query.collectionGroups.findFirst({
    where: eq(collectionGroups.id, groupId),
  });
  if (!group) return jsonError("Group not found", 404);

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
    .where(eq(photos.groupId, groupId));
  const sortOrder = existing.length;

  const [photo] = await db
    .insert(photos)
    .values({ groupId, storageKey, thumbnailKey, sortOrder })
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

export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { searchParams } = new URL(req.url);
  const photoId = parseInt(searchParams.get("photoId") ?? "", 10);
  if (Number.isNaN(photoId)) return jsonError("photoId required", 400);

  const photo = await db.query.photos.findFirst({
    where: eq(photos.id, photoId),
  });
  if (!photo || !photo.groupId) return jsonError("Not found", 404);

  const storage = getStorage();
  await storage.delete(photo.storageKey);
  if (photo.thumbnailKey) await storage.delete(photo.thumbnailKey);
  await db.delete(photos).where(eq(photos.id, photoId));
  return jsonOk({ ok: true });
}
