import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getClickCountsByProduct } from "@/lib/affiliate/clicks";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  return jsonOk({
    productClickCounts: await getClickCountsByProduct(),
  });
}
