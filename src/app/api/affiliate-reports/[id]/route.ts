import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { AFFILIATE_REPORT_STATUSES } from "@/lib/db/schema";
import { updateReportStatus } from "@/lib/affiliate/reports";

const patchSchema = z.object({
  status: z.enum(AFFILIATE_REPORT_STATUSES),
  adminNotes: z.string().max(1000).optional().nullable(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: RouteContext) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const { id } = await params;
  const reportId = parseInt(id, 10);
  if (Number.isNaN(reportId)) return jsonError("Invalid id", 400);

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const updated = await updateReportStatus(reportId, parsed.data);
  if (!updated) return jsonError("Not found", 404);

  return jsonOk(updated);
}
