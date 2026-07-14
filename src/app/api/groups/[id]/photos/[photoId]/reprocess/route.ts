import { handleOwnerPhotoReprocess } from "@/lib/photos-api";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string; photoId: string }> },
) {
  const { id, photoId } = await params;
  return handleOwnerPhotoReprocess("group", id, photoId);
}
