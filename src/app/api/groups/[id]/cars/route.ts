import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars, collectionGroupCars, collectionGroups } from "@/lib/db/schema";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getGroupWithDetails } from "@/lib/groups";
import { z } from "zod";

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

  const body = await req.json();
  const schema = z.object({ carId: z.number().int() });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const car = await db.query.cars.findFirst({
    where: eq(cars.id, parsed.data.carId),
  });
  if (!car) return jsonError("Car not found", 404);

  await db
    .insert(collectionGroupCars)
    .values({ groupId, carId: parsed.data.carId })
    .onConflictDoNothing();

  const details = await getGroupWithDetails(groupId);
  return jsonOk(details);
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
  const carId = parseInt(searchParams.get("carId") ?? "", 10);
  if (Number.isNaN(groupId) || Number.isNaN(carId)) {
    return jsonError("groupId and carId required", 400);
  }

  await db
    .delete(collectionGroupCars)
    .where(
      and(
        eq(collectionGroupCars.groupId, groupId),
        eq(collectionGroupCars.carId, carId),
      ),
    );
  return jsonOk({ ok: true });
}
