import {
  handleOwnerPhotoDelete,
  handleOwnerPhotoReorder,
  handleOwnerPhotoUpload,
} from "@/lib/photos-api";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handleOwnerPhotoUpload(req, "group", id);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handleOwnerPhotoReorder(req, "group", id);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handleOwnerPhotoDelete(req, "group", id);
}
