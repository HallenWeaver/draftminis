import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  like,
  or,
} from "drizzle-orm";
import { cache } from "react";
import { db } from "@/lib/db";
import {
  affiliatePlatforms,
  affiliateProducts,
  AFFILIATE_CATEGORIES,
  AFFILIATE_STATUSES,
  type AffiliateCategory,
  type AffiliatePlatform,
  type AffiliateProduct,
  type AffiliateStatus,
} from "@/lib/db/schema";
import { PUBLIC_AFFILIATE_CATEGORIES } from "./constants";
import { decodeHtmlEntities } from "./html-entities";
import { fetchProductMetadata } from "./metadata-fetcher";
import {
  detectPlatformFromUrl,
  extractExternalProductId,
  resolveAffiliatePage,
  resolveAffiliateUrl,
} from "./platforms";
import {
  clampAffiliateMetaField,
  sanitizeOriginalPriceCents,
} from "./pricing";

export type AffiliateProductJson = ReturnType<typeof productToJson>;

/** Full product shape for admin APIs and forms. */
export function productToJson(
  product: AffiliateProduct,
  platform?: AffiliatePlatform | null,
) {
  return {
    id: product.id,
    platformId: product.platformId,
    platformKey: platform?.key ?? null,
    platformName: platform?.name ?? null,
    category: product.category,
    status: product.status,
    title: decodeHtmlEntities(product.title),
    description: product.description
      ? decodeHtmlEntities(product.description)
      : null,
    priceCents: product.priceCents,
    originalPriceCents: product.originalPriceCents,
    currency: product.currency,
    imageUrl: product.imageUrl,
    affiliateUrl: product.affiliateUrl,
    externalProductId: product.externalProductId,
    trackingTag: product.trackingTag,
    submitterName: product.submitterName,
    submitterEmail: product.submitterEmail,
    submitterNote: product.submitterNote,
    adminNotes: product.adminNotes,
    metadataSource: product.metadataSource,
    lastFetchedAt: product.lastFetchedAt,
    lastPriceSyncAt: product.lastPriceSyncAt,
    reviewedAt: product.reviewedAt,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

/** Public browse/detail payload — no submitter PII, admin notes, or raw store URL. */
export function productToPublicJson(product: AffiliateProductJson) {
  return {
    id: product.id,
    platformId: product.platformId,
    platformKey: product.platformKey,
    platformName: product.platformName,
    category: product.category,
    status: product.status,
    title: product.title,
    description: product.description,
    priceCents: product.priceCents,
    originalPriceCents: product.originalPriceCents,
    currency: product.currency,
    imageUrl: product.imageUrl,
    externalProductId: product.externalProductId,
    metadataSource: product.metadataSource,
    lastFetchedAt: product.lastFetchedAt,
    lastPriceSyncAt: product.lastPriceSyncAt,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export type AffiliateProductPublicJson = ReturnType<typeof productToPublicJson>;

function escapeLikePattern(query: string) {
  return query.replace(/[%_]/g, "");
}

async function loadPlatformMap() {
  const platforms = await db.select().from(affiliatePlatforms);
  return new Map(platforms.map((p) => [p.id, p]));
}

async function getPlatformByKey(key: string) {
  return db.query.affiliatePlatforms.findFirst({
    where: eq(affiliatePlatforms.key, key),
  });
}

export async function listPlatforms() {
  return db.select().from(affiliatePlatforms).orderBy(asc(affiliatePlatforms.name));
}

function buildProductFilters(
  searchParams: URLSearchParams,
  publicOnly: boolean,
  platformId?: number | null,
) {
  const conditions = [];

  if (publicOnly) {
    conditions.push(eq(affiliateProducts.status, "approved"));
    conditions.push(
      inArray(affiliateProducts.category, PUBLIC_AFFILIATE_CATEGORIES),
    );
  } else {
    const status = searchParams.get("status");
    if (
      status &&
      (AFFILIATE_STATUSES as readonly string[]).includes(status)
    ) {
      conditions.push(eq(affiliateProducts.status, status as AffiliateStatus));
    }
  }

  const query = searchParams.get("q")?.trim();
  if (query) {
    const pattern = `%${escapeLikePattern(query)}%`;
    conditions.push(
      publicOnly
        ? or(
            like(affiliateProducts.title, pattern),
            like(affiliateProducts.description, pattern),
          )
        : or(
            like(affiliateProducts.title, pattern),
            like(affiliateProducts.description, pattern),
            like(affiliateProducts.affiliateUrl, pattern),
          ),
    );
  }

  if (platformId) {
    conditions.push(eq(affiliateProducts.platformId, platformId));
  }

  const category = searchParams.get("category");
  if (
    category &&
    (AFFILIATE_CATEGORIES as readonly string[]).includes(category)
  ) {
    conditions.push(
      eq(affiliateProducts.category, category as AffiliateCategory),
    );
  }

  return conditions.length ? and(...conditions) : undefined;
}

export async function listProductsPaginated(
  searchParams: URLSearchParams,
  offset: number,
  limit: number,
  publicOnly: boolean,
) {
  const platformKey = searchParams.get("platform");
  const platform = platformKey ? await getPlatformByKey(platformKey) : null;
  const where = buildProductFilters(searchParams, publicOnly, platform?.id ?? null);
  const platformMap = await loadPlatformMap();

  const items = await db
    .select()
    .from(affiliateProducts)
    .where(where)
    .orderBy(desc(affiliateProducts.updatedAt))
    .limit(limit)
    .offset(offset);

  const [totalRow] = await db
    .select({ total: count() })
    .from(affiliateProducts)
    .where(where);

  const total = totalRow?.total ?? 0;

  if (publicOnly) {
    return {
      items: items.map((p) =>
        productToPublicJson(productToJson(p, platformMap.get(p.platformId) ?? null)),
      ),
      total,
    };
  }

  return {
    items: items.map((p) =>
      productToJson(p, platformMap.get(p.platformId) ?? null),
    ),
    total,
  };
}

export const getProductWithPlatform = cache(async (id: number) => {
  const product = await db.query.affiliateProducts.findFirst({
    where: eq(affiliateProducts.id, id),
  });
  if (!product) return null;
  const platform = await db.query.affiliatePlatforms.findFirst({
    where: eq(affiliatePlatforms.id, product.platformId),
  });
  return productToJson(product, platform ?? null);
});

export async function createProductFromUrl(input: {
  affiliateUrl: string;
  category?: AffiliateCategory;
  status?: AffiliateStatus;
  submitterName?: string | null;
  submitterEmail?: string | null;
  submitterNote?: string | null;
  title?: string | null;
  description?: string | null;
  priceCents?: number | null;
  originalPriceCents?: number | null;
  imageUrl?: string | null;
  adminNotes?: string | null;
  fetchMetadata?: boolean;
}) {
  const platformKey = detectPlatformFromUrl(input.affiliateUrl);
  if (!platformKey) {
    throw new Error("URL must be from a supported affiliate platform");
  }

  const platform = await getPlatformByKey(platformKey);
  if (!platform) throw new Error("Platform not configured");

  const affiliateUrl = input.affiliateUrl.trim();
  // Keep short affiliate/tracking links as-is for outbound clicks; resolve for metadata.
  const resolved = await resolveAffiliatePage(affiliateUrl);
  const resolvedUrl = resolved.finalUrl;

  const manualTitle = clampAffiliateMetaField(input.title, 300);
  const manualDescription =
    input.description !== undefined
      ? clampAffiliateMetaField(input.description, 2_000)
      : undefined;
  const manualPrice = input.priceCents;
  const manualOriginal = input.originalPriceCents;
  const manualImage =
    input.imageUrl !== undefined
      ? clampAffiliateMetaField(input.imageUrl, 2_000)
      : undefined;

  let title = manualTitle || "Produto sem título";
  let description = manualDescription ?? null;
  let priceCents = manualPrice ?? null;
  let originalPriceCents = manualOriginal ?? null;
  let imageUrl = manualImage ?? null;
  let metadataSource: "manual" | "fetched" | "api" = "manual";
  let lastFetchedAt: string | null = null;

  if (input.fetchMetadata !== false) {
    const meta = await fetchProductMetadata(
      resolvedUrl,
      resolved.html
        ? { finalUrl: resolved.finalUrl, html: resolved.html }
        : undefined,
    );
    // Prefer explicit form values; metadata only fills blanks.
    if (!manualTitle && meta.title) title = meta.title;
    if (manualDescription == null && meta.description) {
      description = meta.description;
    }
    if (manualPrice == null && meta.priceCents !== null) {
      priceCents = meta.priceCents;
    }
    if (manualOriginal == null && meta.originalPriceCents !== null) {
      originalPriceCents = meta.originalPriceCents;
    }
    if ((manualImage == null || manualImage === "") && meta.imageUrl) {
      imageUrl = meta.imageUrl;
    }
    metadataSource = meta.source;
    lastFetchedAt = new Date().toISOString();
  }

  originalPriceCents = sanitizeOriginalPriceCents(
    priceCents,
    originalPriceCents,
  );

  const externalProductId =
    extractExternalProductId(resolvedUrl, platformKey) ??
    extractExternalProductId(affiliateUrl, platformKey);

  const [product] = await db
    .insert(affiliateProducts)
    .values({
      platformId: platform.id,
      category: input.category ?? "diecast",
      status: input.status ?? "pending",
      title,
      description,
      priceCents,
      originalPriceCents,
      currency: "BRL",
      imageUrl,
      affiliateUrl,
      externalProductId,
      submitterName: input.submitterName ?? null,
      submitterEmail: input.submitterEmail ?? null,
      submitterNote: input.submitterNote ?? null,
      adminNotes: input.adminNotes ?? null,
      metadataSource,
      lastFetchedAt,
      updatedAt: new Date().toISOString(),
    })
    .returning();

  return productToJson(product, platform);
}

export async function updateProduct(
  id: number,
  data: Partial<{
    category: AffiliateCategory;
    status: AffiliateStatus;
    title: string;
    description: string | null;
    priceCents: number | null;
    originalPriceCents: number | null;
    currency: string;
    imageUrl: string | null;
    affiliateUrl: string;
    adminNotes: string | null;
    trackingTag: string | null;
  }>,
) {
  const existing = await db.query.affiliateProducts.findFirst({
    where: eq(affiliateProducts.id, id),
  });
  if (!existing) return null;

  const reviewedAt =
    data.status === "approved" || data.status === "rejected"
      ? new Date().toISOString()
      : existing.reviewedAt;

  let patch: {
    category?: AffiliateCategory;
    status?: AffiliateStatus;
    title?: string;
    description?: string | null;
    priceCents?: number | null;
    originalPriceCents?: number | null;
    currency?: string;
    imageUrl?: string | null;
    affiliateUrl?: string;
    adminNotes?: string | null;
    trackingTag?: string | null;
    platformId?: number;
    externalProductId?: string | null;
  } = { ...data };
  const nextPrice =
    data.priceCents !== undefined ? data.priceCents : existing.priceCents;
  const nextOriginal =
    data.originalPriceCents !== undefined
      ? data.originalPriceCents
      : existing.originalPriceCents;
  if (sanitizeOriginalPriceCents(nextPrice, nextOriginal) === null) {
    patch = { ...patch, originalPriceCents: null };
  }

  if (data.affiliateUrl) {
    const platformKey = detectPlatformFromUrl(data.affiliateUrl);
    if (!platformKey) {
      throw new Error("URL must be from a supported affiliate platform");
    }
    const platform = await getPlatformByKey(platformKey);
    if (!platform) throw new Error("Platform not configured");
    const resolvedUrl = await resolveAffiliateUrl(data.affiliateUrl.trim());
    patch.platformId = platform.id;
    patch.externalProductId =
      extractExternalProductId(resolvedUrl, platformKey) ??
      extractExternalProductId(data.affiliateUrl, platformKey);
  }

  const [updated] = await db
    .update(affiliateProducts)
    .set({
      ...patch,
      reviewedAt,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(affiliateProducts.id, id))
    .returning();

  const platform = await db.query.affiliatePlatforms.findFirst({
    where: eq(affiliatePlatforms.id, updated.platformId),
  });

  return productToJson(updated, platform ?? null);
}

export async function refetchProductMetadata(id: number) {
  const product = await db.query.affiliateProducts.findFirst({
    where: eq(affiliateProducts.id, id),
  });
  if (!product) return null;

  const resolved = await resolveAffiliatePage(product.affiliateUrl);
  const meta = await fetchProductMetadata(
    resolved.finalUrl,
    resolved.html
      ? { finalUrl: resolved.finalUrl, html: resolved.html }
      : undefined,
  );
  const priceCents = meta.priceCents ?? product.priceCents;
  const originalPriceCents = sanitizeOriginalPriceCents(
    priceCents,
    meta.originalPriceCents ?? product.originalPriceCents,
  );

  const [updated] = await db
    .update(affiliateProducts)
    .set({
      title: meta.title ?? product.title,
      description: meta.description ?? product.description,
      priceCents,
      originalPriceCents,
      imageUrl: meta.imageUrl ?? product.imageUrl,
      metadataSource: meta.source,
      lastFetchedAt: new Date().toISOString(),
      lastPriceSyncAt:
        meta.priceCents !== null || meta.originalPriceCents !== null
          ? new Date().toISOString()
          : product.lastPriceSyncAt,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(affiliateProducts.id, id))
    .returning();

  const platform = await db.query.affiliatePlatforms.findFirst({
    where: eq(affiliatePlatforms.id, updated.platformId),
  });

  return productToJson(updated, platform ?? null);
}

export async function deleteProduct(id: number) {
  await db.delete(affiliateProducts).where(eq(affiliateProducts.id, id));
}

export function isPublicProduct(
  product: AffiliateProductJson | AffiliateProductPublicJson | null,
): boolean {
  if (!product) return false;
  return (
    product.status === "approved" &&
    (PUBLIC_AFFILIATE_CATEGORIES as readonly string[]).includes(product.category)
  );
}

export async function countPendingProducts(): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(affiliateProducts)
    .where(eq(affiliateProducts.status, "pending"));
  return row?.total ?? 0;
}
