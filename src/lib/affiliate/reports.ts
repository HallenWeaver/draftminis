import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  affiliateProductReports,
  affiliateProducts,
  type AffiliateReportReason,
  type AffiliateReportStatus,
} from "@/lib/db/schema";
import { decodeHtmlEntities } from "./html-entities";
import { isPublicProduct, productToJson } from "./products";

export type AffiliateReportJson = {
  id: number;
  productId: number;
  reason: AffiliateReportReason;
  note: string | null;
  status: AffiliateReportStatus;
  adminNotes: string | null;
  createdAt: string;
  resolvedAt: string | null;
  productTitle: string | null;
  productStatus: string | null;
};

function reportToJson(
  report: typeof affiliateProductReports.$inferSelect,
  product?: typeof affiliateProducts.$inferSelect | null,
): AffiliateReportJson {
  return {
    id: report.id,
    productId: report.productId,
    reason: report.reason,
    note: report.note,
    status: report.status,
    adminNotes: report.adminNotes,
    createdAt: report.createdAt,
    resolvedAt: report.resolvedAt,
    productTitle: product ? decodeHtmlEntities(product.title) : null,
    productStatus: product?.status ?? null,
  };
}

export async function createProductReport(input: {
  productId: number;
  reason: AffiliateReportReason;
  note?: string | null;
}) {
  const product = await db.query.affiliateProducts.findFirst({
    where: eq(affiliateProducts.id, input.productId),
  });
  if (!product || !isPublicProduct(productToJson(product))) {
    return null;
  }

  const note = input.note?.trim() || null;
  const [report] = await db
    .insert(affiliateProductReports)
    .values({
      productId: input.productId,
      reason: input.reason,
      note: note && note.length > 500 ? note.slice(0, 500) : note,
      status: "open",
    })
    .returning();

  return reportToJson(report, product);
}

export async function listReports(status?: AffiliateReportStatus) {
  const rows = await db
    .select({
      report: affiliateProductReports,
      product: affiliateProducts,
    })
    .from(affiliateProductReports)
    .leftJoin(
      affiliateProducts,
      eq(affiliateProductReports.productId, affiliateProducts.id),
    )
    .where(status ? eq(affiliateProductReports.status, status) : undefined)
    .orderBy(desc(affiliateProductReports.createdAt));

  return rows.map((row) => reportToJson(row.report, row.product));
}

export async function updateReportStatus(
  id: number,
  data: {
    status: AffiliateReportStatus;
    adminNotes?: string | null;
  },
) {
  const existing = await db.query.affiliateProductReports.findFirst({
    where: eq(affiliateProductReports.id, id),
  });
  if (!existing) return null;

  const resolvedAt =
    data.status === "resolved" || data.status === "dismissed"
      ? new Date().toISOString()
      : null;

  const [updated] = await db
    .update(affiliateProductReports)
    .set({
      status: data.status,
      adminNotes:
        data.adminNotes !== undefined ? data.adminNotes : existing.adminNotes,
      resolvedAt:
        data.status === "open" ? null : (resolvedAt ?? existing.resolvedAt),
    })
    .where(eq(affiliateProductReports.id, id))
    .returning();

  const product = await db.query.affiliateProducts.findFirst({
    where: eq(affiliateProducts.id, updated.productId),
  });

  return reportToJson(updated, product ?? null);
}
