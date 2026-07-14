import type { AffiliateCategory, AffiliatePlatformKey } from "@/lib/db/schema";

export const AFFILIATE_PLATFORM_SEED: {
  key: AffiliatePlatformKey;
  name: string;
}[] = [
  { key: "amazon_br", name: "Amazon Brasil" },
  { key: "americanas", name: "Americanas" },
  { key: "magalu", name: "Magazine Luiza" },
  { key: "mercado_livre", name: "Mercado Livre" },
  { key: "aliexpress", name: "AliExpress" },
  { key: "tiktok_shop", name: "TikTok Shop" },
];

export const AFFILIATE_CATEGORY_LABELS: Record<AffiliateCategory, string> = {
  diecast: "Diecast",
  accessory: "Accessory",
  tool: "Tool",
  display: "Display",
  other: "Other",
};

export const PUBLIC_AFFILIATE_CATEGORIES: AffiliateCategory[] = [
  "diecast",
  "accessory",
  "tool",
  "display",
];

export const AFFILIATE_REPORT_REASON_LABELS: Record<string, string> = {
  broken_link: "Broken link",
  sale_ended: "Sale ended",
  wrong_price: "Wrong price",
  other: "Other",
};
