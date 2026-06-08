import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { jsonError, jsonOk, parsePagination } from "@/lib/api";
import { listCarsPaginated } from "@/lib/cars";
import { requireAdmin } from "@/lib/auth";
import {
  normalizeCarColorFields,
  validateCarColorForSave,
} from "@/lib/car-colors.server";
import { normalizeDiecastBrandName } from "@/lib/diecast-brands";
import { validateDiecastBrandForSave } from "@/lib/diecast-brands.server";
import { z } from "zod";

const carSchema = z.object({
  diecastBrand: z.string().min(1),
  make: z.string().min(1),
  model: z.string().min(1),
  bodyType: z.string().optional().nullable(),
  colorKey: z.string().optional().nullable(),
  colorKeySecondary: z.string().optional().nullable(),
  colorFinish: z.string().optional().nullable(),
  colorName: z.string().optional().nullable(),
  productSeries: z.string().optional().nullable(),
  releaseYear: z.number().int().optional().nullable(),
  acquiredYear: z.number().int().optional().nullable(),
  scale: z.string().optional().nullable(),
  castingName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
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

  const brandError = await validateDiecastBrandForSave(parsed.data.diecastBrand);
  if (brandError) return jsonError(brandError, 400);

  const colors = normalizeCarColorFields(parsed.data);
  const colorError = await validateCarColorForSave(
    colors.colorKey,
    colors.colorFinish,
    colors.colorKeySecondary,
  );
  if (colorError) return jsonError(colorError, 400);

  const [car] = await db
    .insert(cars)
    .values({
      diecastBrand: normalizeDiecastBrandName(parsed.data.diecastBrand),
      make: parsed.data.make,
      model: parsed.data.model,
      bodyType: parsed.data.bodyType ?? null,
      colorKey: colors.colorKey,
      colorKeySecondary: colors.colorKeySecondary,
      colorFinish: colors.colorFinish,
      colorName: colors.colorName,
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
