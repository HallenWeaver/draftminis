import type { AffiliatePlatformKey } from "@/lib/db/schema";
import { envConfigured, PLATFORM_ENV_KEYS } from "./credentials";
import type {
  AffiliatePlatformAdapter,
  DateRange,
  MetricSnapshotInput,
} from "./types";

/**
 * Stub API adapters — return empty until Fly secrets are set and real API
 * clients are wired. Credential validation still reports configured status.
 */
export function createApiStubAdapter(
  platformKey: AffiliatePlatformKey,
  syncMode: "api" | "import" = "api",
): AffiliatePlatformAdapter {
  const envKeys = PLATFORM_ENV_KEYS[platformKey];
  return {
    platformKey,
    envKeys,
    syncMode,
    async validateCredentials() {
      return envConfigured(envKeys);
    },
    async syncMetrics(_range: DateRange): Promise<MetricSnapshotInput[]> {
      if (!envConfigured(envKeys)) return [];
      // Real PAAPI / ML / AliExpress / TikTok Shop clients land here later.
      return [];
    },
  };
}
