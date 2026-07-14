import type { AffiliatePlatformKey } from "@/lib/db/schema";

/** Env var names expected per platform — secrets live in Fly, never the DB. */
export const PLATFORM_ENV_KEYS: Record<AffiliatePlatformKey, string[]> = {
  amazon_br: [
    "AMAZON_PAAPI_ACCESS_KEY",
    "AMAZON_PAAPI_SECRET_KEY",
    "AMAZON_PAAPI_PARTNER_TAG",
  ],
  mercado_livre: ["ML_AFFILIATE_CLIENT_ID", "ML_AFFILIATE_CLIENT_SECRET"],
  aliexpress: ["ALIEXPRESS_APP_KEY", "ALIEXPRESS_APP_SECRET"],
  tiktok_shop: ["TIKTOK_SHOP_APP_KEY", "TIKTOK_SHOP_APP_SECRET"],
  magalu: [],
  americanas: [],
};

export function envConfigured(keys: string[]): boolean {
  if (keys.length === 0) return false;
  return keys.every((key) => Boolean(process.env[key]?.trim()));
}

export function missingEnvKeys(keys: string[]): string[] {
  return keys.filter((key) => !process.env[key]?.trim());
}
