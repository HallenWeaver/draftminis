import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { parseAffiliateMetricsCsv } from "@/lib/affiliate/csv-import";
import { upsertMetricSnapshots } from "@/lib/affiliate/metrics";
import { affiliatePlatformKeySchema } from "@/lib/affiliate/platform-schema";

const metaSchema = z.object({
  platform: affiliatePlatformKeySchema,
});

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const platform = String(form.get("platform") ?? "");
    const meta = metaSchema.safeParse({ platform });
    if (!meta.success) return jsonError("Invalid platform", 400);

    const file = form.get("file");
    if (!(file instanceof File)) {
      return jsonError("CSV file required", 400);
    }
    const text = await file.text();
    try {
      const snapshots = parseAffiliateMetricsCsv(text);
      if (snapshots.length === 0) {
        return jsonError("No metric rows found in CSV", 400);
      }
      const rows = await upsertMetricSnapshots(meta.data.platform, snapshots);
      return jsonOk({ rows, platform: meta.data.platform });
    } catch (e) {
      return jsonError(e instanceof Error ? e.message : "Import failed", 400);
    }
  }

  const body = await req.json();
  const parsed = z
    .object({
      platform: affiliatePlatformKeySchema,
      csv: z.string().min(1),
    })
    .safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  try {
    const snapshots = parseAffiliateMetricsCsv(parsed.data.csv);
    if (snapshots.length === 0) {
      return jsonError("No metric rows found in CSV", 400);
    }
    const rows = await upsertMetricSnapshots(parsed.data.platform, snapshots);
    return jsonOk({ rows, platform: parsed.data.platform });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Import failed", 400);
  }
}
