import { count, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  affiliateClicks,
  affiliatePlatforms,
  affiliateProducts,
} from "@/lib/db/schema";

export async function logAffiliateClick(input: {
  productId: number;
  referrer?: string | null;
  userAgent?: string | null;
  locale?: string | null;
}) {
  await db.insert(affiliateClicks).values({
    productId: input.productId,
    referrer: input.referrer?.slice(0, 500) ?? null,
    userAgent: input.userAgent?.slice(0, 500) ?? null,
    locale: input.locale ?? null,
    clickedAt: new Date().toISOString(),
  });
}

export async function getClickCountsByProduct(): Promise<
  Record<number, number>
> {
  const rows = await db
    .select({
      productId: affiliateClicks.productId,
      total: count(),
    })
    .from(affiliateClicks)
    .groupBy(affiliateClicks.productId);

  return Object.fromEntries(rows.map((r) => [r.productId, r.total]));
}

export async function getTotalClicks(): Promise<number> {
  const [row] = await db.select({ total: count() }).from(affiliateClicks);
  return row?.total ?? 0;
}

export async function getClicksByPlatform(): Promise<
  { platformKey: string; platformName: string; clicks: number }[]
> {
  const rows = await db
    .select({
      platformKey: affiliatePlatforms.key,
      platformName: affiliatePlatforms.name,
      clicks: count(),
    })
    .from(affiliateClicks)
    .innerJoin(
      affiliateProducts,
      eq(affiliateClicks.productId, affiliateProducts.id),
    )
    .innerJoin(
      affiliatePlatforms,
      eq(affiliateProducts.platformId, affiliatePlatforms.id),
    )
    .groupBy(affiliatePlatforms.key, affiliatePlatforms.name);

  return rows;
}
