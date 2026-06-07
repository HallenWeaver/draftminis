import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { count } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars, collectionGroups } from "@/lib/db/schema";
import { AdminExportButton } from "@/components/admin-export-button";
import { AdminImportButton } from "@/components/admin-import-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const [{ carCount }] = await db.select({ carCount: count() }).from(cars);
  const [{ groupCount }] = await db
    .select({ groupCount: count() })
    .from(collectionGroups);

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-3xl font-bold">{carCount}</CardTitle>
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
            <CardTitle className="text-3xl font-bold">{groupCount}</CardTitle>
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
