import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { refetchProductMetadata } from "@/lib/affiliate/products";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: RouteContext) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const { id } = await params;
  const productId = parseInt(id, 10);
  if (Number.isNaN(productId)) return jsonError("Invalid id", 400);

  const product = await refetchProductMetadata(productId);
  if (!product) return jsonError("Not found", 404);
  return jsonOk(product);
}
