import { and, count, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  affiliateClicks,
  affiliatePlatforms,
  affiliateProducts,
  type AffiliatePlatformKey,
} from "@/lib/db/schema";
import type {
  AffiliatePlatformAdapter,
  DateRange,
  MetricSnapshotInput,
} from "./types";

/**
 * Always-on adapter: aggregates our outbound click logs into daily snapshots.
 * Does not require third-party credentials.
 */
export function createClicksAdapter(
  platformKey: AffiliatePlatformKey,
): AffiliatePlatformAdapter {
  return {
    platformKey,
    envKeys: [],
    syncMode: "clicks",
    async validateCredentials() {
      return true;
    },
    async syncMetrics(range: DateRange): Promise<MetricSnapshotInput[]> {
      const platform = await db.query.affiliatePlatforms.findFirst({
        where: eq(affiliatePlatforms.key, platformKey),
      });
      if (!platform) return [];

      const rows = await db
        .select({
          date: sql<string>`substr(${affiliateClicks.clickedAt}, 1, 10)`,
          clicks: count(),
        })
        .from(affiliateClicks)
        .innerJoin(
          affiliateProducts,
          eq(affiliateClicks.productId, affiliateProducts.id),
        )
        .where(
          and(
            eq(affiliateProducts.platformId, platform.id),
            gte(affiliateClicks.clickedAt, `${range.from}T00:00:00`),
            lte(affiliateClicks.clickedAt, `${range.to}T23:59:59.999Z`),
          ),
        )
        .groupBy(sql`substr(${affiliateClicks.clickedAt}, 1, 10)`);

      return rows.map((row) => ({
        date: row.date,
        clicks: row.clicks,
        orders: 0,
        revenueCents: 0,
        commissionCents: 0,
        source: "clicks" as const,
        rawRef: "site_click_aggregate",
      }));
    },
  };
}
