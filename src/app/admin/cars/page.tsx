import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminCarsList } from "@/components/admin-cars-list";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata = { title: "Cars" };

function AdminCarsListFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 max-w-md" />
      <Card className="overflow-hidden p-0">
        <div className="space-y-0 p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="mb-3 h-4 w-full last:mb-0" />
          ))}
        </div>
      </Card>
    </div>
  );
}

export default async function AdminCarsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-medium">Cars</h1>
        <Link
          href="/admin/cars/new"
          className={cn(buttonVariants({ size: "sm" }))}
        >
          Add car
        </Link>
      </div>
      <Suspense fallback={<AdminCarsListFallback />}>
        <AdminCarsList />
      </Suspense>
    </div>
  );
}
