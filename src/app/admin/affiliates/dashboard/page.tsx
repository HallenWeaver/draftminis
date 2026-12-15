import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  countPendingProducts,
} from "@/lib/affiliate/products";
import {
  getClicksByPlatform,
  getTotalClicks,
} from "@/lib/affiliate/clicks";
import { listAdapterStatuses } from "@/lib/affiliate/adapters";
import { listRecentSnapshots } from "@/lib/affiliate/metrics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { SyncClicksButton } from "@/components/admin-affiliate-sync-button";
import { formatMoneyCents } from "@/lib/affiliate/pricing";

export default async function AdminAffiliatesDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const adapters = listAdapterStatuses();
  const [totalClicks, pendingCount, platformClicks, snapshots] =
    await Promise.all([
      getTotalClicks(),
      countPendingProducts(),
      getClicksByPlatform(),
      listRecentSnapshots(14),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-medium">Affiliate dashboard</h1>
        <div className="flex flex-wrap gap-2">
          <SyncClicksButton />
          <Link
            href="/admin/affiliates/settings"
            className={buttonVariants({ variant: "secondary" })}
          >
            Settings
          </Link>
          <Link
            href="/admin/affiliates/reports"
            className={buttonVariants({ variant: "ghost" })}
          >
            Reports
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Total clicks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-medium">{totalClicks}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Live from outbound redirects
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pending submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-medium">{pendingCount}</p>
            <Link
              href="/admin/affiliates?status=pending"
              className="mt-1 block text-xs text-primary hover:underline"
            >
              Review queue
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Clicks by platform</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {platformClicks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No clicks yet.</p>
          ) : (
            platformClicks.map((row) => (
              <div
                key={row.platformKey}
                className="flex justify-between text-sm"
              >
                <span>{row.platformName}</span>
                <span>{row.clicks}</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Platform adapters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {adapters.map((a) => (
            <div
              key={a.platformKey}
              className="rounded border border-border px-3 py-2 text-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{a.platformKey}</span>
                <span className="text-xs text-muted-foreground">
                  {a.configured ? "Configured" : a.syncMode === "import" ? "Import" : "Not configured"}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{a.message}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent metric snapshots</CardTitle>
        </CardHeader>
        <CardContent>
          {snapshots.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No snapshots yet. Run “Sync all click metrics” or import a CSV.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-2">Date</th>
                    <th className="py-2 pr-2">Platform</th>
                    <th className="py-2 pr-2">Clicks</th>
                    <th className="py-2 pr-2">Orders</th>
                    <th className="py-2 pr-2">Commission</th>
                    <th className="py-2">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {snapshots.map((row) => (
                    <tr key={row.id} className="border-b border-border/60">
                      <td className="py-2 pr-2">{row.date}</td>
                      <td className="py-2 pr-2">{row.platformName}</td>
                      <td className="py-2 pr-2">{row.clicks}</td>
                      <td className="py-2 pr-2">{row.orders}</td>
                      <td className="py-2 pr-2">
                        {formatMoneyCents(row.commissionCents) ?? "—"}
                      </td>
                      <td className="py-2">{row.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
