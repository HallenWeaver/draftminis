import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import {
  deletePhoto,
  reorderPhotos,
  uploadPhoto,
} from "@/lib/photos";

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

  const result = await uploadPhoto({ kind: "car", id: carId }, file);
  if (!result.ok) return jsonError(result.error, result.status);
  return jsonOk(result.photo, { status: result.status });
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

  const updated = await reorderPhotos({ kind: "car", id: carId }, order);
  return jsonOk(updated);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const carId = parseInt(id, 10);
  const { searchParams } = new URL(req.url);
  const photoId = parseInt(searchParams.get("photoId") ?? "", 10);
  if (Number.isNaN(photoId)) return jsonError("photoId required", 400);

  const result = await deletePhoto({ kind: "car", id: carId }, photoId);
  if (!result) return jsonError("Not found", 404);
  return jsonOk(result);
}
