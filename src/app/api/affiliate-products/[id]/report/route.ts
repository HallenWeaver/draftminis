import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { AFFILIATE_REPORT_REASONS } from "@/lib/db/schema";
import { createProductReport } from "@/lib/affiliate/reports";
import { checkRateLimit, getClientIp } from "@/lib/affiliate/rate-limit";

const reportSchema = z.object({
  reason: z.enum(AFFILIATE_REPORT_REASONS),
  note: z.string().max(500).optional().nullable(),
  website: z.string().optional(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: RouteContext) {
  const { id } = await params;
  const productId = parseInt(id, 10);
  if (Number.isNaN(productId)) return jsonError("Invalid id", 400);

  const body = await req.json();
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  if (parsed.data.website) {
    return jsonOk({ ok: true, message: "received" });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`report:${ip}`)) {
    return jsonError("Too many reports. Try again later.", 429);
  }

  const report = await createProductReport({
    productId,
    reason: parsed.data.reason,
    note: parsed.data.note,
  });
  if (!report) return jsonError("Not found", 404);

  return jsonOk({ ok: true, id: report.id });
}
