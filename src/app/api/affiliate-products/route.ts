import { z } from "zod";
import { jsonError, jsonOk, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import {
  AFFILIATE_CATEGORIES,
  AFFILIATE_STATUSES,
} from "@/lib/db/schema";
import { createProductFromUrl, listProductsPaginated } from "@/lib/affiliate/products";
import { isAllowedAffiliateHost } from "@/lib/affiliate/platforms";

const createSchema = z.object({
  affiliateUrl: z.string().url(),
  category: z.enum(AFFILIATE_CATEGORIES).optional(),
  status: z.enum(AFFILIATE_STATUSES).optional(),
  title: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  priceCents: z.number().int().optional().nullable(),
  originalPriceCents: z.number().int().optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  adminNotes: z.string().optional().nullable(),
  fetchMetadata: z.boolean().optional(),
});

export async function GET(req: Request) {
  const { auth } = await import("@/lib/auth");
  const session = await auth();
  const { searchParams } = new URL(req.url);
  // Admin list pages always pass ?status=…; the public browse page does not.
  // Without this, a logged-in admin sees pending cards on /pt/afiliados that 404 on click.
  const publicOnly = !session?.user || !searchParams.has("status");
  const { page, limit, offset } = parsePagination(searchParams);
  const { items, total } = await listProductsPaginated(
    searchParams,
    offset,
    limit,
    publicOnly,
  );
  return jsonOk({
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);
  if (!isAllowedAffiliateHost(parsed.data.affiliateUrl)) {
    return jsonError("URL must be from a supported affiliate platform", 400);
  }

  try {
    const product = await createProductFromUrl({
      ...parsed.data,
      status: parsed.data.status ?? "approved",
    });
    return jsonOk(product, { status: 201 });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Create failed", 400);
  }
}
