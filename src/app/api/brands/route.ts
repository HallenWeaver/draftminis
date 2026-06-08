import { jsonOk } from "@/lib/api";
import { listDiecastBrandNames } from "@/lib/diecast-brands.server";

export async function GET() {
  const brands = await listDiecastBrandNames();
  return jsonOk({ brands });
}
