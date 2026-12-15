import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { AdminCarForm } from "@/components/admin-car-form";
import { AdminPhotoUpload } from "@/components/admin-photo-upload";
import { getCarWithPhotos } from "@/lib/cars";
import { listBodyTypeNames } from "@/lib/body-types.server";
import { listCarColorKeys } from "@/lib/car-colors.server";
import { listDiecastBrandNames } from "@/lib/diecast-brands.server";
import { AdminDeleteButton } from "@/components/admin-delete-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const car = await db.query.cars.findFirst({
    where: eq(cars.id, parseInt(id, 10)),
  });
  return { title: car ? `Edit ${car.make} ${car.model}` : "Edit car" };
}

export default async function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  const { id } = await params;
  const carId = parseInt(id, 10);
  const car = await getCarWithPhotos(carId);
  if (!car) notFound();
  const [bodyTypes, diecastBrands, colorKeys] = await Promise.all([
    listBodyTypeNames(),
    listDiecastBrandNames(),
    listCarColorKeys(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-medium">
          Edit {car.make} {car.model}
        </h1>
        <div className="flex items-center gap-3">
          <Link
            href={`/pt/cars/${carId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            View on site
          </Link>
          <AdminDeleteButton
            confirm="Delete this car and all its photos?"
            endpoint={`/api/cars/${carId}`}
            redirectTo="/admin/cars"
            label="Delete car"
          />
        </div>
      </div>
      <AdminCarForm
        bodyTypes={bodyTypes}
        diecastBrands={diecastBrands}
        colorKeys={colorKeys}
        initial={{
          id: car.id,
          diecastBrand: car.diecastBrand,
          make: car.make,
          model: car.model,
          bodyType: car.bodyType,
          colorKey: car.colorKey,
          colorKeySecondary: car.colorKeySecondary,
          colorFinish: car.colorFinish,
          colorName: car.colorName,
          productSeries: car.productSeries,
          releaseYear: car.releaseYear,
          acquiredYear: car.acquiredYear,
          scale: car.scale,
          castingName: car.castingName,
          notes: car.notes,
        }}
      />
      <section>
        <h2 className="mb-4 font-medium">Photos</h2>
        <AdminPhotoUpload
          entity="cars"
          entityId={carId}
          photos={car.photos.map((p) => ({
            id: p.id,
            url: p.url,
            thumbnailUrl: p.thumbnailUrl,
            sortOrder: p.sortOrder,
          }))}
        />
      </section>
    </div>
  );
}
