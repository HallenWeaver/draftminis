import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { collectionGroups } from "@/lib/db/schema";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { deletePhoto, uploadPhoto } from "@/lib/photos";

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

  const result = await uploadPhoto({ kind: "group", id: groupId }, file);
  if (!result.ok) return jsonError(result.error, result.status);
  return jsonOk(result.photo, { status: result.status });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const groupId = parseInt(id, 10);
  const { searchParams } = new URL(req.url);
  const photoId = parseInt(searchParams.get("photoId") ?? "", 10);
  if (Number.isNaN(photoId)) return jsonError("photoId required", 400);

  const result = await deletePhoto({ kind: "group", id: groupId }, photoId);
  if (!result) return jsonError("Not found", 404);
  return jsonOk(result);
}
