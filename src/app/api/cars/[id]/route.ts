import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { jsonError, jsonOk } from "@/lib/api";
import { getCarWithPhotos, deleteCarFully, normalizeColor } from "@/lib/cars";
import { requireAdmin } from "@/lib/auth";
import { z } from "zod";

import { mergePatch } from "@/lib/patch";
import { normalizeDiecastBrandName } from "@/lib/diecast-brands";
import { validateDiecastBrandForSave } from "@/lib/diecast-brands.server";

const carPatchSchema = z.object({
  diecastBrand: z.string().min(1).optional(),
  make: z.string().min(1).optional(),
  model: z.string().min(1).optional(),
  bodyType: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  productSeries: z.string().optional().nullable(),
  releaseYear: z.number().int().optional().nullable(),
  acquiredYear: z.number().int().optional().nullable(),
  scale: z.string().optional().nullable(),
  castingName: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const car = await getCarWithPhotos(parseInt(id, 10));
  if (!car) return jsonError("Not found", 404);
  return jsonOk(car);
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
  const parsed = carPatchSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const existing = await db.query.cars.findFirst({ where: eq(cars.id, carId) });
  if (!existing) return jsonError("Not found", 404);

  if (parsed.data.diecastBrand !== undefined) {
    const brandError = await validateDiecastBrandForSave(parsed.data.diecastBrand);
    if (brandError) return jsonError(brandError, 400);
  }

  const updates = mergePatch(existing, parsed.data);
  if (parsed.data.color !== undefined) {
    updates.color = normalizeColor(parsed.data.color);
  }
  if (parsed.data.diecastBrand !== undefined) {
    updates.diecastBrand = normalizeDiecastBrandName(parsed.data.diecastBrand);
  }

  await db
    .update(cars)
    .set({
      ...updates,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(cars.id, carId));

  const car = await getCarWithPhotos(carId);
  return jsonOk(car);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);
  const { id } = await params;
  const carId = parseInt(id, 10);
  const existing = await db.query.cars.findFirst({ where: eq(cars.id, carId) });
  if (!existing) return jsonError("Not found", 404);
  await deleteCarFully(carId);
  return jsonOk({ ok: true });
}
