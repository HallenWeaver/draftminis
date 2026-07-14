/** Shared price display helpers for affiliate products (cents → BRL etc.). */

export function formatMoneyCents(
  priceCents: number | null | undefined,
  currency = "BRL",
): string | null {
  if (priceCents == null) return null;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(priceCents / 100);
}

/** Percent off when original > sale; otherwise null. */
export function discountPercent(
  priceCents: number | null | undefined,
  originalPriceCents: number | null | undefined,
): number | null {
  if (
    priceCents == null ||
    originalPriceCents == null ||
    originalPriceCents <= 0 ||
    priceCents >= originalPriceCents
  ) {
    return null;
  }
  return Math.round((1 - priceCents / originalPriceCents) * 100);
}

/** Convert a reais string like "49,90", "49.90", or "1.234,56" to cents. */
export function reaisToCents(raw: string): number | null {
  const trimmed = raw.trim().replace(/\s/g, "");
  if (!trimmed) return null;

  let normalized = trimmed;
  if (normalized.includes(",") && normalized.includes(".")) {
    // pt-BR thousands: 1.234,56 → 1234.56
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  } else if (normalized.includes(",")) {
    normalized = normalized.replace(",", ".");
  }

  const value = parseFloat(normalized);
  if (Number.isNaN(value) || value < 0) return null;
  return Math.round(value * 100);
}

export function centsToReaisInput(cents: number | null | undefined): string {
  if (cents == null) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

/** Drop original when it is not strictly higher than the sale price. */
export function sanitizeOriginalPriceCents(
  priceCents: number | null | undefined,
  originalPriceCents: number | null | undefined,
): number | null {
  if (originalPriceCents == null) return null;
  if (priceCents != null && originalPriceCents <= priceCents) return null;
  return originalPriceCents;
}

const MAX_META_TITLE = 300;
const MAX_META_DESCRIPTION = 2_000;
const MAX_META_IMAGE_URL = 2_000;

export function clampAffiliateMetaField(
  value: string | null | undefined,
  max: number,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

export function clampAffiliateMetadata(meta: {
  title: string | null;
  description: string | null;
  imageUrl: string | null;
}) {
  return {
    title: clampAffiliateMetaField(meta.title, MAX_META_TITLE),
    description: clampAffiliateMetaField(meta.description, MAX_META_DESCRIPTION),
    imageUrl: clampAffiliateMetaField(meta.imageUrl, MAX_META_IMAGE_URL),
  };
}
