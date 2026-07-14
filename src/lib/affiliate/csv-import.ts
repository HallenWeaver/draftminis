import type { MetricSnapshotInput } from "./adapters/types";
import { reaisToCents } from "./pricing";

/**
 * Parse a simple CSV with headers (case-insensitive):
 * date, orders, revenue_cents|revenue, commission_cents|commission, clicks?
 */
export function parseAffiliateMetricsCsv(
  text: string,
  source: "import" = "import",
): MetricSnapshotInput[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const dateIdx = headers.findIndex((h) => h === "date" || h === "day");
  const ordersIdx = headers.findIndex((h) => h === "orders" || h === "order");
  const clicksIdx = headers.findIndex((h) => h === "clicks" || h === "click");
  const revenueIdx = headers.findIndex(
    (h) =>
      h === "revenue_cents" ||
      h === "revenue" ||
      h === "sales" ||
      h === "sales_cents",
  );
  const commissionIdx = headers.findIndex(
    (h) => h === "commission_cents" || h === "commission" || h === "earnings",
  );

  if (dateIdx < 0) {
    throw new Error("CSV must include a date column");
  }

  const snapshots: MetricSnapshotInput[] = [];
  for (const line of lines.slice(1)) {
    const cols = splitCsvLine(line);
    const dateRaw = cols[dateIdx]?.trim();
    if (!dateRaw) continue;
    const date = normalizeDate(dateRaw);
    if (!date) continue;

    const revenueRaw = revenueIdx >= 0 ? cols[revenueIdx] : "0";
    const commissionRaw = commissionIdx >= 0 ? cols[commissionIdx] : "0";

    snapshots.push({
      date,
      clicks: clicksIdx >= 0 ? parseIntSafe(cols[clicksIdx]) : 0,
      orders: ordersIdx >= 0 ? parseIntSafe(cols[ordersIdx]) : 0,
      revenueCents: parseMoneyToCents(revenueRaw, headers[revenueIdx]),
      commissionCents: parseMoneyToCents(commissionRaw, headers[commissionIdx]),
      source,
      rawRef: "csv_import",
    });
  }
  return snapshots;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  result.push(current);
  return result;
}

function parseIntSafe(value: string | undefined): number {
  if (!value) return 0;
  const n = parseInt(value.replace(/[^\d-]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

function parseMoneyToCents(value: string | undefined, header?: string): number {
  if (!value) return 0;
  if (header?.includes("cents")) return parseIntSafe(value);
  // Integer-looking values without decimal separators are treated as cents.
  if (!/[.,]/.test(value) && /^\s*-?\d+\s*$/.test(value)) {
    return parseIntSafe(value);
  }
  return reaisToCents(value.replace(/[^\d,.-]/g, "")) ?? 0;
}

function normalizeDate(raw: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const br = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}
