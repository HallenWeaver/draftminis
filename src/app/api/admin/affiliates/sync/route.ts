import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import {
  listAdapterStatuses,
  syncPlatformApi,
  syncPlatformClicks,
} from "@/lib/affiliate/adapters";
import {
  defaultDateRange,
  upsertMetricSnapshots,
} from "@/lib/affiliate/metrics";
import { affiliatePlatformKeySchema } from "@/lib/affiliate/platform-schema";

const bodySchema = z.object({
  platform: affiliatePlatformKeySchema.optional(),
  mode: z.enum(["clicks", "api", "both"]).optional().default("clicks"),
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError("Unauthorized", 401);

  const json = await req.json().catch(() => ({}));
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return jsonError(parsed.error.message, 400);

  const range = parsed.data.from && parsed.data.to
    ? { from: parsed.data.from, to: parsed.data.to }
    : defaultDateRange(30);

  const statuses = listAdapterStatuses();
  const targets = parsed.data.platform
    ? statuses.filter((s) => s.platformKey === parsed.data.platform)
    : statuses;

  const results: {
    platformKey: string;
    mode: string;
    rows: number;
    message?: string;
  }[] = [];

  for (const status of targets) {
    if (parsed.data.mode === "clicks" || parsed.data.mode === "both") {
      const snaps = await syncPlatformClicks(status.platformKey, range);
      const rows = await upsertMetricSnapshots(status.platformKey, snaps);
      results.push({
        platformKey: status.platformKey,
        mode: "clicks",
        rows,
      });
    }

    if (parsed.data.mode === "api" || parsed.data.mode === "both") {
      if (!status.configured && status.syncMode === "api") {
        results.push({
          platformKey: status.platformKey,
          mode: "api",
          rows: 0,
          message: status.message,
        });
        continue;
      }
      const snaps = await syncPlatformApi(status.platformKey, range);
      const rows = await upsertMetricSnapshots(status.platformKey, snaps);
      results.push({
        platformKey: status.platformKey,
        mode: "api",
        rows,
        message:
          rows === 0
            ? "No API metrics returned (credentials stub or empty range)."
            : undefined,
      });
    }
  }

  return jsonOk({ range, results });
}
