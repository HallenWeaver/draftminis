import type { AffiliatePlatformKey } from "@/lib/db/schema";
import { createApiStubAdapter } from "./api-stub";
import { createClicksAdapter } from "./clicks";
import { envConfigured, missingEnvKeys, PLATFORM_ENV_KEYS } from "./credentials";
import type { AdapterStatus, AffiliatePlatformAdapter, DateRange } from "./types";

/** Platforms with a future/live affiliate reporting API (stubs until wired). */
const API_PLATFORMS = new Set<AffiliatePlatformKey>([
  "aliexpress",
  "mercado_livre",
  "tiktok_shop",
  "amazon_br",
]);

function getAdapter(platformKey: AffiliatePlatformKey): AffiliatePlatformAdapter {
  if (API_PLATFORMS.has(platformKey)) {
    return createApiStubAdapter(platformKey, "api");
  }
  // magalu / americanas: portal CSV only
  return createApiStubAdapter(platformKey, "import");
}

function getClicksSyncAdapter(
  platformKey: AffiliatePlatformKey,
): AffiliatePlatformAdapter {
  return createClicksAdapter(platformKey);
}

export function listAdapterStatuses(): AdapterStatus[] {
  const keys = Object.keys(PLATFORM_ENV_KEYS) as AffiliatePlatformKey[];
  return keys.map((platformKey) => {
    const envKeys = PLATFORM_ENV_KEYS[platformKey];
    const configured = envConfigured(envKeys);
    const missing = missingEnvKeys(envKeys);

    if (platformKey === "magalu" || platformKey === "americanas") {
      return {
        platformKey,
        configured: false,
        envKeys,
        syncMode: "import" as const,
        message: "Use CSV import from the portal export (no public affiliate API).",
      };
    }

    if (platformKey === "amazon_br") {
      return {
        platformKey,
        configured,
        envKeys,
        syncMode: configured ? ("api" as const) : ("import" as const),
        message: configured
          ? "PAAPI / Creators API credentials present (product refresh). Earnings via report import."
          : missing.length
            ? `Missing: ${missing.join(", ")}. Or import Associates CSV/XML reports.`
            : "Not configured — import Associates reports or set API secrets.",
      };
    }

    return {
      platformKey,
      configured,
      envKeys,
      syncMode: "api" as const,
      message: configured
        ? "Credentials present — API sync ready when client is enabled."
        : missing.length
          ? `Missing: ${missing.join(", ")}`
          : "Not configured",
    };
  });
}

export async function syncPlatformClicks(
  platformKey: AffiliatePlatformKey,
  range: DateRange,
) {
  return getClicksSyncAdapter(platformKey).syncMetrics(range);
}

export async function syncPlatformApi(
  platformKey: AffiliatePlatformKey,
  range: DateRange,
) {
  return getAdapter(platformKey).syncMetrics(range);
}
