import { eq } from "drizzle-orm";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { cars, collectionGroups } from "@/lib/db/schema";
import {
  deletePhoto,
  type PhotoOwner,
  reorderPhotos,
  reprocessPhotoForOwner,
  uploadPhoto,
} from "@/lib/photos";

async function requireAdminResponse() {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  return null;
}

async function resolveOwner(
  kind: PhotoOwner["kind"],
  id: number,
): Promise<PhotoOwner | Response> {
  if (kind === "car") {
    const car = await db.query.cars.findFirst({ where: eq(cars.id, id) });
    if (!car) return jsonError("Car not found", 404);
    return { kind: "car", id };
  }
  const group = await db.query.collectionGroups.findFirst({
    where: eq(collectionGroups.id, id),
  });
  if (!group) return jsonError("Group not found", 404);
  return { kind: "group", id };
}

export async function handleOwnerPhotoUpload(
  req: Request,
  kind: PhotoOwner["kind"],
  idParam: string,
) {
  const unauthorized = await requireAdminResponse();
  if (unauthorized) return unauthorized;

  const id = parseInt(idParam, 10);
  const owner = await resolveOwner(kind, id);
  if (owner instanceof Response) return owner;

  const form = await req.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return jsonError("No file provided", 400);
  }

  const result = await uploadPhoto(owner, file);
  if (!result.ok) return jsonError(result.error, result.status);
  return jsonOk(result.photo, { status: result.status });
}

export async function handleOwnerPhotoReorder(
  req: Request,
  kind: PhotoOwner["kind"],
  idParam: string,
) {
  const unauthorized = await requireAdminResponse();
  if (unauthorized) return unauthorized;

  const id = parseInt(idParam, 10);
  const owner = await resolveOwner(kind, id);
  if (owner instanceof Response) return owner;

  const body = await req.json();
  const order: number[] = body.sortOrder;
  if (!Array.isArray(order)) return jsonError("sortOrder array required", 400);

  const updated = await reorderPhotos(owner, order);
  return jsonOk(updated);
}

export async function handleOwnerPhotoDelete(
  req: Request,
  kind: PhotoOwner["kind"],
  idParam: string,
) {
  const unauthorized = await requireAdminResponse();
  if (unauthorized) return unauthorized;

  const id = parseInt(idParam, 10);
  const { searchParams } = new URL(req.url);
  const photoId = parseInt(searchParams.get("photoId") ?? "", 10);
  if (Number.isNaN(photoId)) return jsonError("photoId required", 400);

  const result = await deletePhoto({ kind, id }, photoId);
  if (!result) return jsonError("Not found", 404);
  return jsonOk(result);
}

export async function handleOwnerPhotoReprocess(
  kind: PhotoOwner["kind"],
  idParam: string,
  photoIdParam: string,
) {
  const unauthorized = await requireAdminResponse();
  if (unauthorized) return unauthorized;

  const id = parseInt(idParam, 10);
  const photoId = parseInt(photoIdParam, 10);
  if (Number.isNaN(id) || Number.isNaN(photoId)) {
    return jsonError("Invalid id", 400);
  }

  try {
    const photo = await reprocessPhotoForOwner({ kind, id }, photoId);
    if (!photo) return jsonError("Not found", 404);
    return jsonOk(photo);
  } catch {
    return jsonError("Failed to reprocess photo", 500);
  }
}
