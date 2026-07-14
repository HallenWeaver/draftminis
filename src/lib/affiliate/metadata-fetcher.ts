import { decodeHtmlEntities } from "./html-entities";
import {
  clampAffiliateMetadata,
  reaisToCents,
  sanitizeOriginalPriceCents,
} from "./pricing";
import { fetchAllowlistedHtml } from "./platforms";

export type MetadataResult = {
  title: string | null;
  imageUrl: string | null;
  priceCents: number | null;
  originalPriceCents: number | null;
  currency: string;
  description: string | null;
  source: "manual" | "fetched" | "api";
  confidence: "high" | "medium" | "low";
};

function parsePriceToCents(raw: string | null | undefined): number | null {
  if (!raw) return null;
  return reaisToCents(raw.replace(/[^\d,.-]/g, ""));
}

function extractMetaContent(html: string, property: string): string | null {
  const patterns = [
    new RegExp(
      `<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+name=["']${property}["'][^>]+content=["']([^"']+)["']`,
      "i",
    ),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeHtmlEntities(match[1].trim());
  }
  return null;
}

function extractTitleTag(html: string): string | null {
  const match = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return match?.[1] ? decodeHtmlEntities(match[1].trim()) : null;
}

function isAmazonHost(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return (
      host === "link.amazon" ||
      host === "a.co" ||
      host === "amzn.to" ||
      host === "amazon.com.br" ||
      host.endsWith(".amazon.com.br") ||
      host === "www.amazon.com" ||
      host.endsWith(".amazon.com")
    );
  } catch {
    return false;
  }
}

function isGenericStoreTitle(title: string | null | undefined): boolean {
  if (!title) return true;
  const t = title.trim();
  return /^(amazon|amazon\.com(\.br)?|mercado\s*livre)$/i.test(t);
}

function isGenericStoreImage(url: string | null | undefined): boolean {
  if (!url) return true;
  return /share-icons|\/amazon\.png|nav-logo|sprite|g\/\d+\/gno|favicon/i.test(
    url,
  );
}

function cleanAmazonTitle(title: string): string {
  return title
    .replace(/\s*[\|:\-–—]\s*Amazon(?:\.com(?:\.br)?)?\s*$/i, "")
    .trim();
}

/** Amazon often omits OG tags; scrape PDP fields instead. */
function extractAmazonPdp(html: string): {
  title: string | null;
  imageUrl: string | null;
  priceCents: number | null;
  originalPriceCents: number | null;
  description: string | null;
} {
  const productTitle = html.match(
    /id=["']productTitle["'][^>]*>\s*([^<]+?)\s*</i,
  )?.[1];
  let title = productTitle
    ? cleanAmazonTitle(decodeHtmlEntities(productTitle.trim()))
    : null;
  if (!title) {
    const fromTag = extractTitleTag(html);
    title = fromTag ? cleanAmazonTitle(fromTag) : null;
  }
  if (isGenericStoreTitle(title)) title = null;

  let imageUrl: string | null =
    html.match(/data-old-hires=["']([^"']+)["']/i)?.[1] ??
    html.match(
      /id=["']landingImage["'][^>]+(?:data-src|src)=["']([^"']+)["']/i,
    )?.[1] ??
    null;

  if (!imageUrl) {
    const dyn = html.match(/data-a-dynamic-image=["']([^"']+)["']/i)?.[1];
    if (dyn) {
      try {
        const decoded = dyn
          .replace(/&quot;/g, '"')
          .replace(/&#34;/g, '"')
          .replace(/&amp;/g, "&");
        const map = JSON.parse(decoded) as Record<string, [number, number]>;
        const urls = Object.keys(map);
        urls.sort((a, b) => {
          const areaA = (map[a]?.[0] ?? 0) * (map[a]?.[1] ?? 0);
          const areaB = (map[b]?.[0] ?? 0) * (map[b]?.[1] ?? 0);
          return areaB - areaA;
        });
        imageUrl = urls[0] ?? null;
      } catch {
        // ignore
      }
    }
  }

  if (isGenericStoreImage(imageUrl)) imageUrl = null;

  const priceCents =
    parsePriceToCents(
      html.match(/class=["']a-offscreen["'][^>]*>\s*(R\$\s*[\d.,]+)/i)?.[1],
    ) ??
    parsePriceToCents(html.match(/"priceAmount"\s*:\s*([\d.]+)/)?.[1]) ??
    null;

  const originalPriceCents =
    parsePriceToCents(
      html.match(
        /basisPrice[\s\S]{0,200}?class=["']a-offscreen["'][^>]*>\s*(R\$\s*[\d.,]+)/i,
      )?.[1],
    ) ??
    parsePriceToCents(html.match(/"listPrice"\s*:\s*"?([\d.]+)"?/)?.[1]) ??
    null;

  const description =
    html
      .match(
        /id=["']feature-bullets["'][\s\S]{0,4000}?class=["']a-list-item["'][^>]*>\s*([\s\S]*?)\s*<\/span>/i,
      )?.[1]
      ?.replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 500) ?? null;

  return {
    title,
    imageUrl,
    priceCents,
    originalPriceCents:
      originalPriceCents != null &&
      priceCents != null &&
      originalPriceCents > priceCents
        ? originalPriceCents
        : null,
    description: description ? decodeHtmlEntities(description) : null,
  };
}

function looksLikeAmazonSoftblock(html: string): boolean {
  return (
    html.length < 30_000 &&
    /robot check|captcha|api-services-support@amazon\.com|automated access/i.test(
      html,
    )
  );
}

/** Best-effort JSON-LD Offer prices (sale + list/original). */
function extractJsonLdPrices(html: string): {
  priceCents: number | null;
  originalPriceCents: number | null;
  currency: string | null;
} {
  const scriptRe =
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  let priceCents: number | null = null;
  let originalPriceCents: number | null = null;
  let currency: string | null = null;

  while ((match = scriptRe.exec(html)) !== null) {
    try {
      const data = JSON.parse(match[1].trim()) as unknown;
      const nodes = Array.isArray(data) ? data : [data];
      for (const node of nodes) {
        const found = walkJsonLdForOffer(node);
        if (found.priceCents != null) priceCents = found.priceCents;
        if (found.originalPriceCents != null) {
          originalPriceCents = found.originalPriceCents;
        }
        if (found.currency) currency = found.currency;
      }
    } catch {
      // ignore invalid JSON-LD
    }
  }

  return { priceCents, originalPriceCents, currency };
}

function walkJsonLdForOffer(node: unknown): {
  priceCents: number | null;
  originalPriceCents: number | null;
  currency: string | null;
} {
  let priceCents: number | null = null;
  let originalPriceCents: number | null = null;
  let currency: string | null = null;

  if (!node || typeof node !== "object") {
    return { priceCents, originalPriceCents, currency };
  }

  const obj = node as Record<string, unknown>;
  const type = obj["@type"];
  const types = Array.isArray(type) ? type : type ? [type] : [];

  if (
    types.some(
      (t) =>
        typeof t === "string" &&
        (t.toLowerCase() === "offer" || t.toLowerCase() === "aggregateoffer"),
    )
  ) {
    const low =
      parsePriceToCents(String(obj.lowPrice ?? obj.price ?? "")) ?? null;
    const high =
      parsePriceToCents(String(obj.highPrice ?? obj.listPrice ?? "")) ?? null;
    if (low != null) priceCents = low;
    if (high != null && low != null && high > low) originalPriceCents = high;
    else if (high != null && low == null) priceCents = high;

    const spec = obj.priceSpecification;
    if (spec && typeof spec === "object") {
      const specs = Array.isArray(spec) ? spec : [spec];
      for (const s of specs) {
        if (!s || typeof s !== "object") continue;
        const ps = s as Record<string, unknown>;
        const amount = parsePriceToCents(String(ps.price ?? ""));
        const name = String(ps.priceType ?? ps.name ?? "").toLowerCase();
        if (amount == null) continue;
        if (
          name.includes("list") ||
          name.includes("regular") ||
          name.includes("strikethrough")
        ) {
          originalPriceCents = amount;
        } else {
          priceCents = amount;
        }
      }
    }

    if (typeof obj.priceCurrency === "string") currency = obj.priceCurrency;
  }

  for (const value of Object.values(obj)) {
    if (value && typeof value === "object") {
      const nested = walkJsonLdForOffer(value);
      if (priceCents == null && nested.priceCents != null) {
        priceCents = nested.priceCents;
      }
      if (originalPriceCents == null && nested.originalPriceCents != null) {
        originalPriceCents = nested.originalPriceCents;
      }
      if (!currency && nested.currency) currency = nested.currency;
    }
  }

  return { priceCents, originalPriceCents, currency };
}

/** "54 reais com 99 centavos" / "54 reais" → cents. */
function parsePtBrReaisLabel(label: string): number | null {
  const withCents = label.match(
    /(\d+)\s*reais(?:\s*com\s*(\d+)\s*centavos)?/i,
  );
  if (!withCents) return null;
  const reais = parseInt(withCents[1], 10);
  const centavos = withCents[2] ? parseInt(withCents[2], 10) : 0;
  if (Number.isNaN(reais) || Number.isNaN(centavos)) return null;
  return reais * 100 + centavos;
}

/**
 * Mercado Livre (and share/social pages) expose prices as accessibility labels:
 * `Antes: 54 reais com 99 centavos` / `Agora: 49 reais com 90 centavos`.
 */
function extractMercadoLivreAriaPrices(html: string): {
  priceCents: number | null;
  originalPriceCents: number | null;
} {
  const pairs: { original: number | null; sale: number | null }[] = [];
  const labelRe = /aria-label="([^"]+)"/gi;
  let match: RegExpExecArray | null;
  let pendingOriginal: number | null = null;

  while ((match = labelRe.exec(html)) !== null) {
    const label = match[1];
    if (/^Antes:/i.test(label)) {
      pendingOriginal = parsePtBrReaisLabel(label);
      continue;
    }
    if (/^Agora:/i.test(label)) {
      const sale = parsePtBrReaisLabel(label);
      if (sale != null) {
        pairs.push({ original: pendingOriginal, sale });
        pendingOriginal = null;
      }
    }
  }

  const first = pairs[0];
  if (!first?.sale) {
    return { priceCents: null, originalPriceCents: null };
  }

  let originalPriceCents = first.original;
  if (originalPriceCents != null && originalPriceCents <= first.sale) {
    originalPriceCents = null;
  }

  return {
    priceCents: first.sale,
    originalPriceCents,
  };
}

/**
 * Fallback: adjacent R$ amounts that include cents (e.g. R$54,99 R$49,90).
 */
function extractVisiblePricePair(html: string): {
  priceCents: number | null;
  originalPriceCents: number | null;
} {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");

  const strike =
    text.match(
      /~~\s*(?:R\$\s*)?([\d]+[.,]\d{2})\s*~~[\s\S]{0,40}?(?:R\$\s*)?([\d]+[.,]\d{2})/i,
    ) ??
    text.match(
      /(?:R\$\s*)([\d]+[.,]\d{2})\s*(?:R\$\s*)([\d]+[.,]\d{2})/i,
    );

  if (strike) {
    const a = parsePriceToCents(strike[1]);
    const b = parsePriceToCents(strike[2]);
    if (a != null && b != null) {
      if (a > b) return { originalPriceCents: a, priceCents: b };
      if (b > a) return { originalPriceCents: b, priceCents: a };
      return { priceCents: a, originalPriceCents: null };
    }
  }

  return { priceCents: null, originalPriceCents: null };
}

export async function fetchProductMetadata(
  url: string,
  prefetched?: { finalUrl: string; html: string },
): Promise<MetadataResult> {
  const empty: MetadataResult = {
    title: null,
    imageUrl: null,
    priceCents: null,
    originalPriceCents: null,
    currency: "BRL",
    description: null,
    source: "fetched",
    confidence: "low",
  };

  try {
    const page = prefetched ?? (await fetchAllowlistedHtml(url));
    if (!page) return empty;

    const html = page.html;
    const finalUrl = page.finalUrl;
    const amazon = isAmazonHost(url) || isAmazonHost(finalUrl);

    if (amazon && looksLikeAmazonSoftblock(html)) {
      return empty;
    }

    // Amazon PDP HTML is large; keep enough for productTitle / landingImage / price.
    const limited = html.slice(0, amazon ? 1_200_000 : 500_000);

    const fromAmazon = amazon ? extractAmazonPdp(limited) : null;

    let title =
      fromAmazon?.title ??
      extractMetaContent(limited, "og:title") ??
      extractMetaContent(limited, "twitter:title") ??
      extractTitleTag(limited);

    if (title && amazon) title = cleanAmazonTitle(title);
    if (isGenericStoreTitle(title)) title = fromAmazon?.title ?? null;

    let imageUrl =
      fromAmazon?.imageUrl ??
      extractMetaContent(limited, "og:image") ??
      extractMetaContent(limited, "twitter:image");
    if (isGenericStoreImage(imageUrl)) {
      imageUrl = fromAmazon?.imageUrl ?? null;
    }

    let description =
      fromAmazon?.description ??
      extractMetaContent(limited, "og:description") ??
      extractMetaContent(limited, "description");
    if (description && isGenericStoreTitle(description)) {
      description = fromAmazon?.description ?? null;
    }

    const priceRaw =
      extractMetaContent(limited, "product:price:amount") ??
      extractMetaContent(limited, "og:price:amount");

    const originalRaw =
      extractMetaContent(limited, "product:original_price:amount") ??
      extractMetaContent(limited, "product:pretax_price:amount") ??
      extractMetaContent(limited, "og:price:standard_amount");

    const currencyMeta =
      extractMetaContent(limited, "product:price:currency") ??
      extractMetaContent(limited, "og:price:currency");

    const fromLd = extractJsonLdPrices(limited);
    const fromMl = extractMercadoLivreAriaPrices(limited);
    const fromVisible = extractVisiblePricePair(limited);

    let priceCents =
      fromAmazon?.priceCents ??
      parsePriceToCents(priceRaw) ??
      fromMl.priceCents ??
      fromLd.priceCents ??
      fromVisible.priceCents;
    let originalPriceCents =
      fromAmazon?.originalPriceCents ??
      parsePriceToCents(originalRaw) ??
      fromMl.originalPriceCents ??
      fromLd.originalPriceCents ??
      fromVisible.originalPriceCents;

    if (
      priceCents != null &&
      originalPriceCents != null &&
      originalPriceCents <= priceCents
    ) {
      originalPriceCents = null;
    }

    const currency = (
      currencyMeta ??
      fromLd.currency ??
      "BRL"
    ).toUpperCase();

    const clamped = clampAffiliateMetadata({
      title,
      description,
      imageUrl,
    });
    const hasTitle = Boolean(clamped.title);
    const hasImage = Boolean(clamped.imageUrl);

    return {
      title: clamped.title,
      imageUrl: clamped.imageUrl,
      priceCents,
      originalPriceCents: sanitizeOriginalPriceCents(
        priceCents,
        originalPriceCents,
      ),
      currency,
      description: clamped.description,
      source: "fetched",
      confidence:
        hasTitle && hasImage && priceCents !== null
          ? "high"
          : hasTitle
            ? "medium"
            : "low",
    };
  } catch {
    return empty;
  }
}
