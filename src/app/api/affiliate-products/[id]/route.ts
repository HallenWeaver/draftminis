import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import {
  AFFILIATE_CATEGORIES,
  AFFILIATE_STATUSES,
} from "@/lib/db/schema";
import {
  deleteProduct,
  getProductWithPlatform,
  isPublicProduct,
  productToPublicJson,
  updateProduct,
} from "@/lib/affiliate/products";
import { isAllowedAffiliateHost } from "@/lib/affiliate/platforms";

const patchSchema = z.object({
  category: z.enum(AFFILIATE_CATEGORIES).optional(),
  status: z.enum(AFFILIATE_STATUSES).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  priceCents: z.number().int().optional().nullable(),
  originalPriceCents: z.number().int().optional().nullable(),
  currency: z.string().optional(),
  imageUrl: z.string().url().optional().nullable(),
  affiliateUrl: z.string().url().optional(),
  adminNotes: z.string().optional().nullable(),
  trackingTag: z.string().optional().nullable(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  const productId = parseInt(id, 10);
  if (Number.isNaN(productId)) return jsonError("Invalid id", 400);

  const product = await getProductWithPlatform(productId);
  if (!product) return jsonError("Not found", 404);

  if (isPublicProduct(product)) {
    return jsonOk(productToPublicJson(product));
  }

  const session = await requireAdmin();
  if (!session) return jsonError("Not found", 404);

  return jsonOk(product);
}

export async function PATCH(req: Request, { params }: RouteContext) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const { id } = await params;
  const productId = parseInt(id, 10);
  if (Number.isNaN(productId)) return jsonError("Invalid id", 400);

  const existing = await getProductWithPlatform(productId);
  if (!existing) return jsonError("Not found", 404);

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  if (parsed.data.affiliateUrl && !isAllowedAffiliateHost(parsed.data.affiliateUrl)) {
    return jsonError("URL must be from a supported affiliate platform", 400);
  }

  try {
    const updated = await updateProduct(productId, parsed.data);
    return jsonOk(updated);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Update failed", 400);
  }
}

export async function DELETE(_req: Request, { params }: RouteContext) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const { id } = await params;
  const productId = parseInt(id, 10);
  if (Number.isNaN(productId)) return jsonError("Invalid id", 400);

  await deleteProduct(productId);
  return jsonOk({ ok: true });
}
