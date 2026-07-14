import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  affiliateMetricSnapshots,
  affiliatePlatforms,
  type AffiliatePlatformKey,
} from "@/lib/db/schema";
import type { MetricSnapshotInput } from "./adapters/types";

export async function upsertMetricSnapshots(
  platformKey: AffiliatePlatformKey,
  snapshots: MetricSnapshotInput[],
) {
  const platform = await db.query.affiliatePlatforms.findFirst({
    where: eq(affiliatePlatforms.key, platformKey),
  });
  if (!platform || snapshots.length === 0) return 0;

  let written = 0;
  for (const snap of snapshots) {
    const existing = await db.query.affiliateMetricSnapshots.findFirst({
      where: and(
        eq(affiliateMetricSnapshots.platformId, platform.id),
        eq(affiliateMetricSnapshots.date, snap.date),
        eq(affiliateMetricSnapshots.source, snap.source),
      ),
    });

    if (existing) {
      await db
        .update(affiliateMetricSnapshots)
        .set({
          clicks: snap.clicks,
          orders: snap.orders,
          revenueCents: snap.revenueCents,
          commissionCents: snap.commissionCents,
          rawRef: snap.rawRef ?? null,
        })
        .where(eq(affiliateMetricSnapshots.id, existing.id));
    } else {
      await db.insert(affiliateMetricSnapshots).values({
        platformId: platform.id,
        date: snap.date,
        clicks: snap.clicks,
        orders: snap.orders,
        revenueCents: snap.revenueCents,
        commissionCents: snap.commissionCents,
        source: snap.source,
        rawRef: snap.rawRef ?? null,
      });
    }
    written += 1;
  }
  return written;
}

export async function listRecentSnapshots(limit = 90) {
  const rows = await db
    .select({
      id: affiliateMetricSnapshots.id,
      date: affiliateMetricSnapshots.date,
      clicks: affiliateMetricSnapshots.clicks,
      orders: affiliateMetricSnapshots.orders,
      revenueCents: affiliateMetricSnapshots.revenueCents,
      commissionCents: affiliateMetricSnapshots.commissionCents,
      source: affiliateMetricSnapshots.source,
      platformKey: affiliatePlatforms.key,
      platformName: affiliatePlatforms.name,
    })
    .from(affiliateMetricSnapshots)
    .innerJoin(
      affiliatePlatforms,
      eq(affiliateMetricSnapshots.platformId, affiliatePlatforms.id),
    )
    .orderBy(desc(affiliateMetricSnapshots.date), asc(affiliatePlatforms.name))
    .limit(limit);

  return rows;
}

export function defaultDateRange(days = 30): { from: string; to: string } {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - (days - 1));
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}
