import { z } from "zod";
import {
  AFFILIATE_PLATFORM_KEYS,
  type AffiliatePlatformKey,
} from "@/lib/db/schema";

/** Shared Zod enum for affiliate platform keys (admin sync/import routes). */
export const affiliatePlatformKeySchema = z.enum(
  AFFILIATE_PLATFORM_KEYS as unknown as [
    AffiliatePlatformKey,
    ...AffiliatePlatformKey[],
  ],
);
