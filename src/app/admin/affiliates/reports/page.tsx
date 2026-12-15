import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listRecentSnapshots } from "@/lib/affiliate/metrics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SyncClicksButton } from "@/components/admin-affiliate-sync-button";
import { formatMoneyCents } from "@/lib/affiliate/pricing";

export default async function AdminAffiliatesReportsPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const snapshots = await listRecentSnapshots(120);

  // Prefer site-click snapshots for click totals; commerce from other sources.
  const byPlatform = new Map<
    string,
    { name: string; clicks: number; orders: number; commissionCents: number }
  >();
  const siteClicksByDay = new Map<string, number>();
  const otherClicksByDay = new Map<string, number>();

  for (const row of snapshots) {
    const dayKey = `${row.platformKey}:${row.date}`;
    const current = byPlatform.get(row.platformKey) ?? {
      name: row.platformName,
      clicks: 0,
      orders: 0,
      commissionCents: 0,
    };

    if (row.source === "clicks") {
      siteClicksByDay.set(
        dayKey,
        Math.max(siteClicksByDay.get(dayKey) ?? 0, row.clicks),
      );
    } else {
      current.orders += row.orders;
      current.commissionCents += row.commissionCents;
      otherClicksByDay.set(
        dayKey,
        (otherClicksByDay.get(dayKey) ?? 0) + row.clicks,
      );
    }
    byPlatform.set(row.platformKey, current);
  }

  const dayKeys = new Set([
    ...siteClicksByDay.keys(),
    ...otherClicksByDay.keys(),
  ]);
  for (const dayKey of dayKeys) {
    const platformKey = dayKey.slice(0, dayKey.indexOf(":"));
    const current = byPlatform.get(platformKey);
    if (!current) continue;
    current.clicks +=
      siteClicksByDay.get(dayKey) ?? otherClicksByDay.get(dayKey) ?? 0;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-medium">Affiliate reports</h1>
        <SyncClicksButton />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Totals (from stored snapshots)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {byPlatform.size === 0 ? (
            <p className="text-sm text-muted-foreground">
              No snapshot data yet. Sync clicks or import a CSV from Settings.
            </p>
          ) : (
            [...byPlatform.entries()].map(([key, row]) => (
              <div
                key={key}
                className="flex flex-wrap justify-between gap-2 border-b border-border/60 py-2 text-sm last:border-0"
              >
                <span className="font-medium">{row.name}</span>
                <span className="text-muted-foreground">
                  {row.clicks} clicks · {row.orders} orders ·{" "}
                  {formatMoneyCents(row.commissionCents) ?? "—"}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily snapshots</CardTitle>
        </CardHeader>
        <CardContent>
          {snapshots.length === 0 ? (
            <p className="text-sm text-muted-foreground">No rows.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-2">Date</th>
                    <th className="py-2 pr-2">Platform</th>
                    <th className="py-2 pr-2">Clicks</th>
                    <th className="py-2 pr-2">Orders</th>
                    <th className="py-2 pr-2">Revenue</th>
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
                        {formatMoneyCents(row.revenueCents) ?? "—"}
                      </td>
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
