import type { AffiliatePlatformKey } from "@/lib/db/schema";

const PLATFORM_HOSTS: Record<AffiliatePlatformKey, string[]> = {
  amazon_br: [
    "amazon.com.br",
    "www.amazon.com.br",
    "amzn.to",
    "a.co",
    "link.amazon",
  ],
  americanas: ["americanas.com.br", "www.americanas.com.br"],
  magalu: [
    "magazineluiza.com.br",
    "www.magazineluiza.com.br",
    "magalu.com.br",
    "www.magalu.com.br",
  ],
  mercado_livre: [
    "mercadolivre.com.br",
    "www.mercadolivre.com.br",
    "produto.mercadolivre.com.br",
    "meli.la",
    "www.meli.la",
  ],
  aliexpress: [
    "aliexpress.com",
    "www.aliexpress.com",
    "pt.aliexpress.com",
    "s.click.aliexpress.com",
  ],
  tiktok_shop: [
    "tiktok.com",
    "www.tiktok.com",
    "shop.tiktok.com",
    "www.tiktokshop.com",
  ],
};

const SHORTENER_HOSTS = new Set([
  "meli.la",
  "www.meli.la",
  "amzn.to",
  "a.co",
  "link.amazon",
  "s.click.aliexpress.com",
]);

export const AFFILIATE_FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
  "Cache-Control": "no-cache",
};

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "::1" ||
    host === "0.0.0.0" ||
    host === "169.254.169.254"
  ) {
    return true;
  }
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  return false;
}

export function detectPlatformFromUrl(url: string): AffiliatePlatformKey | null {
  try {
    const host = new URL(url).hostname.toLowerCase();
    for (const [key, hosts] of Object.entries(PLATFORM_HOSTS) as [
      AffiliatePlatformKey,
      string[],
    ][]) {
      if (hosts.some((h) => host === h || host.endsWith(`.${h}`))) {
        if (key === "tiktok_shop" && !isTikTokShopUrl(url)) {
          continue;
        }
        return key;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function isTikTokShopUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.includes("/shop") ||
    lower.includes("tiktokshop") ||
    lower.includes("shop.tiktok")
  );
}

/** HTTPS + allowlisted host + not a private/metadata IP. */
export function isAllowedAffiliateHost(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    if (isBlockedHostname(parsed.hostname)) return false;
    return detectPlatformFromUrl(url) !== null;
  } catch {
    return false;
  }
}

function isShortenerUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return SHORTENER_HOSTS.has(host);
  } catch {
    return false;
  }
}

/**
 * Fetch HTML while validating every redirect hop against the affiliate host
 * allowlist (prevents open-redirect SSRF via shorteners).
 */
export async function fetchAllowlistedHtml(
  url: string,
): Promise<{ finalUrl: string; html: string } | null> {
  let current = url;
  if (!isAllowedAffiliateHost(current)) return null;

  for (let hop = 0; hop < 6; hop++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12_000);
      const res = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: AFFILIATE_FETCH_HEADERS,
      });
      clearTimeout(timeout);

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (res.body) void res.body.cancel();
        if (!loc) return null;
        let next: string;
        try {
          next = new URL(loc, current).href;
        } catch {
          return null;
        }
        if (!isAllowedAffiliateHost(next)) return null;
        current = next;
        continue;
      }

      if (!res.ok) {
        if (res.body) void res.body.cancel();
        return null;
      }
      if (!isAllowedAffiliateHost(current)) return null;
      const html = await res.text();
      return { finalUrl: current, html };
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Resolve shorteners hop-by-hop. Original short link should still be stored
 * for outbound clicks; this is for metadata / product-id extraction only.
 * When the URL is a shortener, returns fetched HTML so callers can reuse it.
 */
export async function resolveAffiliatePage(
  url: string,
): Promise<{ finalUrl: string; html: string | null }> {
  if (!isAllowedAffiliateHost(url)) {
    throw new Error("URL must be from a supported affiliate platform");
  }
  if (!isShortenerUrl(url)) return { finalUrl: url, html: null };

  const page = await fetchAllowlistedHtml(url);
  if (!page) {
    throw new Error("Could not resolve affiliate short URL safely");
  }
  return { finalUrl: page.finalUrl, html: page.html };
}

export async function resolveAffiliateUrl(url: string): Promise<string> {
  return (await resolveAffiliatePage(url)).finalUrl;
}

export function extractExternalProductId(
  url: string,
  platformKey: AffiliatePlatformKey,
): string | null {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname;

    if (platformKey === "amazon_br") {
      const dp = path.match(/\/dp\/([A-Z0-9]{10})/i);
      if (dp) return dp[1].toUpperCase();
      const gp = path.match(/\/gp\/product\/([A-Z0-9]{10})/i);
      if (gp) return gp[1].toUpperCase();
    }

    if (platformKey === "mercado_livre") {
      const mlb = path.match(/(MLB-?\d+)/i);
      if (mlb) return mlb[1].toUpperCase().replace("-", "");
    }

    if (platformKey === "magalu" || platformKey === "americanas") {
      const id = path.match(/\/p\/([a-z0-9]+)/i);
      if (id) return id[1];
    }

    if (platformKey === "aliexpress") {
      const item = path.match(/\/item\/(\d+)/i);
      if (item) return item[1];
    }

    if (platformKey === "tiktok_shop") {
      const product = path.match(/product\/(\d+)/i);
      if (product) return product[1];
    }
  } catch {
    return null;
  }
  return null;
}
