import { db } from "@/lib/db";
import { collectionGroups } from "@/lib/db/schema";
import { jsonError, jsonOk, parsePagination } from "@/lib/api";
import { listGroupsPaginated } from "@/lib/groups";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

const groupSchema = z.object({
  name: z.string().min(1),
  groupType: z.enum(["pack", "bundle", "theme_set"]),
  diecastBrand: z.string().min(1),
  releaseYear: z.number().int().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const hasFilter = ["group_type", "diecast_brand", "name", "release_year"].some(
    (k) => searchParams.has(k) && searchParams.get(k),
  );

  if (!hasFilter) {
    return jsonOk({
      items: [],
      total: 0,
      page: 1,
      totalPages: 0,
      message: "Apply at least one filter",
    });
  }

  const { page, limit, offset } = parsePagination(searchParams);
  const { items, total } = await listGroupsPaginated(
    searchParams,
    offset,
    limit,
  );
  return jsonOk({
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const body = await req.json();
  const parsed = groupSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const [group] = await db
    .insert(collectionGroups)
    .values({
      name: parsed.data.name,
      groupType: parsed.data.groupType,
      diecastBrand: parsed.data.diecastBrand,
      releaseYear: parsed.data.releaseYear ?? null,
      notes: parsed.data.notes ?? null,
      updatedAt: new Date().toISOString(),
    })
    .returning();

  return jsonOk(group, { status: 201 });
}
