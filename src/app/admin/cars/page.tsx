import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { cars } from "@/lib/db/schema";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata = { title: "Cars" };

export default async function AdminCarsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const list = await db.select().from(cars).orderBy(desc(cars.updatedAt));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Cars</h1>
        <Link
          href="/admin/cars/new"
          className={cn(buttonVariants({ size: "sm" }))}
        >
          Add car
        </Link>
      </div>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Brand</th>
                <th className="px-4 py-3 text-left font-medium">Make / Model</th>
                <th className="px-4 py-3 text-left font-medium">Series</th>
                <th className="px-4 py-3 text-left font-medium">Color</th>
                <th className="px-4 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((car) => (
                <tr
                  key={car.id}
                  className="border-b border-border transition-colors last:border-0 hover:bg-secondary/50"
                >
                  <td className="px-4 py-3">{car.diecastBrand}</td>
                  <td className="px-4 py-3">
                    {car.make} {car.model}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {car.productSeries ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {car.color ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/cars/${car.id}`}
                      className="text-primary hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
