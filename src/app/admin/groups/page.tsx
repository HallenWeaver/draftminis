import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { collectionGroups } from "@/lib/db/schema";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata = { title: "Groups" };

const TYPE_LABELS: Record<string, string> = {
  pack: "Pack",
  bundle: "Bundle",
  theme_set: "Theme set",
};

export default async function AdminGroupsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const list = await db
    .select()
    .from(collectionGroups)
    .orderBy(desc(collectionGroups.updatedAt));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Collection groups</h1>
        <Link
          href="/admin/groups/new"
          className={cn(buttonVariants({ size: "sm" }))}
        >
          Add group
        </Link>
      </div>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
                <th className="px-4 py-3 text-left font-medium">Brand</th>
                <th className="px-4 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((g) => (
                <tr
                  key={g.id}
                  className="border-b border-border transition-colors last:border-0 hover:bg-secondary/50"
                >
                  <td className="px-4 py-3">{g.name}</td>
                  <td className="px-4 py-3">
                    {TYPE_LABELS[g.groupType] ?? g.groupType}
                  </td>
                  <td className="px-4 py-3">{g.diecastBrand}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/groups/${g.id}`}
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
