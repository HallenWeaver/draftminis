import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { collectionGroups } from "@/lib/db/schema";
import { jsonError, jsonOk } from "@/lib/api";
import { getGroupWithDetails, deleteGroupFully } from "@/lib/groups";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

const groupPatchSchema = z.object({
  name: z.string().min(1).optional(),
  groupType: z.enum(["pack", "bundle", "theme_set"]).optional(),
  diecastBrand: z.string().min(1).optional(),
  releaseYear: z.number().int().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const group = await getGroupWithDetails(parseInt(id, 10));
  if (!group) return jsonError("Not found", 404);
  return jsonOk(group);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const groupId = parseInt(id, 10);
  const body = await req.json();
  const parsed = groupPatchSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const existing = await db.query.collectionGroups.findFirst({
    where: eq(collectionGroups.id, groupId),
  });
  if (!existing) return jsonError("Not found", 404);

  await db
    .update(collectionGroups)
    .set({
      name: parsed.data.name ?? existing.name,
      groupType: parsed.data.groupType ?? existing.groupType,
      diecastBrand: parsed.data.diecastBrand ?? existing.diecastBrand,
      releaseYear:
        parsed.data.releaseYear !== undefined
          ? parsed.data.releaseYear
          : existing.releaseYear,
      notes:
        parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(collectionGroups.id, groupId));

  const group = await getGroupWithDetails(groupId);
  return jsonOk(group);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const groupId = parseInt(id, 10);
  const existing = await db.query.collectionGroups.findFirst({
    where: eq(collectionGroups.id, groupId),
  });
  if (!existing) return jsonError("Not found", 404);
  await deleteGroupFully(groupId);
  return jsonOk({ ok: true });
}
