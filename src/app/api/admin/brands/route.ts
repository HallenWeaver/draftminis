import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import {
  addDiecastBrand,
  listDiecastBrandNames,
} from "@/lib/diecast-brands.server";

export async function GET() {
  const brands = await listDiecastBrandNames();
  return jsonOk({ brands });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const body = await req.json();
  const name = typeof body.name === "string" ? body.name : "";
  const result = await addDiecastBrand(name);
  if ("error" in result) return jsonError(result.error, 400);

  return jsonOk({ name: result.name }, { status: 201 });
}
