import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { reprocessPhotoForOwner } from "@/lib/photos";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string; photoId: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const { id, photoId: photoIdStr } = await params;
  const groupId = parseInt(id, 10);
  const photoId = parseInt(photoIdStr, 10);
  if (Number.isNaN(groupId) || Number.isNaN(photoId)) {
    return jsonError("Invalid id", 400);
  }

  try {
    const photo = await reprocessPhotoForOwner(
      { kind: "group", id: groupId },
      photoId,
    );
    if (!photo) return jsonError("Not found", 404);
    return jsonOk(photo);
  } catch {
    return jsonError("Failed to reprocess photo", 500);
  }
}
