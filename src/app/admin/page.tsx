import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { count } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars, collectionGroups } from "@/lib/db/schema";
import {
  getCarsMissingPhotos,
  getRecentlyUpdatedCars,
} from "@/lib/admin-dashboard";
import { AdminExportButton } from "@/components/admin-export-button";
import { AdminImportButton } from "@/components/admin-import-button";
import { AdminBrandsPanel } from "@/components/admin-brands-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listDiecastBrandNames } from "@/lib/diecast-brands.server";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const [{ carCount }] = await db.select({ carCount: count() }).from(cars);
  const [{ groupCount }] = await db
    .select({ groupCount: count() })
    .from(collectionGroups);
  const [recentCars, missingPhotoCars, diecastBrands] = await Promise.all([
    getRecentlyUpdatedCars(8),
    getCarsMissingPhotos(12),
    listDiecastBrandNames(),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-medium">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-3xl font-medium">{carCount}</CardTitle>
            <p className="text-sm text-muted-foreground">Cars</p>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/cars"
              className="text-sm text-primary hover:underline"
            >
              Manage cars →
            </Link>
          </CardContent>
        </Card>
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-3xl font-medium">{groupCount}</CardTitle>
            <p className="text-sm text-muted-foreground">Collection groups</p>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/groups"
              className="text-sm text-primary hover:underline"
            >
              Manage groups →
            </Link>
          </CardContent>
        </Card>
      </div>

      {recentCars.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recently updated</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {recentCars.map((car) => (
                <li
                  key={car.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {car.make} {car.model}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {car.diecastBrand}
                    </p>
                  </div>
                  <Link
                    href={`/admin/cars/${car.id}`}
                    className="shrink-0 text-sm text-primary hover:underline"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {missingPhotoCars.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Missing photos</CardTitle>
            <p className="text-sm text-muted-foreground">
              Cars with no photos uploaded yet
            </p>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {missingPhotoCars.map((car) => (
                <li
                  key={car.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {car.make} {car.model}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {car.diecastBrand}
                    </p>
                  </div>
                  <Link
                    href={`/admin/cars/${car.id}`}
                    className="shrink-0 text-sm text-primary hover:underline"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <AdminBrandsPanel brands={diecastBrands} />

      <Card>
        <CardHeader>
          <CardTitle>Backup & restore</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-start gap-4">
          <AdminExportButton />
          <AdminImportButton />
        </CardContent>
      </Card>
    </div>
  );
}
