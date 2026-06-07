import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { jsonError, jsonOk, parsePagination } from "@/lib/api";
import { listCarsPaginated, normalizeColor } from "@/lib/cars";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

const carSchema = z.object({
  diecastBrand: z.string().min(1),
  make: z.string().min(1),
  model: z.string().min(1),
  bodyType: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  productSeries: z.string().optional().nullable(),
  releaseYear: z.number().int().optional().nullable(),
  acquiredYear: z.number().int().optional().nullable(),
  scale: z.string().optional().nullable(),
  castingName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const hasFilter = [
    "diecast_brand",
    "make",
    "model",
    "body_type",
    "color",
    "product_series",
    "release_year",
    "acquired_year",
  ].some((k) => searchParams.has(k) && searchParams.get(k));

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
  const { items, total } = await listCarsPaginated(searchParams, offset, limit);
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
  const parsed = carSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const [car] = await db
    .insert(cars)
    .values({
      diecastBrand: parsed.data.diecastBrand,
      make: parsed.data.make,
      model: parsed.data.model,
      bodyType: parsed.data.bodyType ?? null,
      color: normalizeColor(parsed.data.color),
      productSeries: parsed.data.productSeries ?? null,
      releaseYear: parsed.data.releaseYear ?? null,
      acquiredYear: parsed.data.acquiredYear ?? null,
      scale: parsed.data.scale ?? null,
      castingName: parsed.data.castingName ?? null,
      notes: parsed.data.notes ?? null,
      updatedAt: new Date().toISOString(),
    })
    .returning();

  return jsonOk(car, { status: 201 });
}
