import { desc, eq, notExists } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars, photos } from "@/lib/db/schema";

export async function getRecentlyUpdatedCars(limit = 8) {
  return db
    .select({
      id: cars.id,
      diecastBrand: cars.diecastBrand,
      make: cars.make,
      model: cars.model,
      updatedAt: cars.updatedAt,
    })
    .from(cars)
    .orderBy(desc(cars.updatedAt))
    .limit(limit);
}

export async function getCarsMissingPhotos(limit = 12) {
  return db
    .select({
      id: cars.id,
      diecastBrand: cars.diecastBrand,
      make: cars.make,
      model: cars.model,
    })
    .from(cars)
    .where(
      notExists(
        db
          .select({ id: photos.id })
          .from(photos)
          .where(eq(photos.carId, cars.id)),
      ),
    )
    .limit(limit);
}
