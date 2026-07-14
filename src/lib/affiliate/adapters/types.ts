import type { AffiliatePlatformKey } from "@/lib/db/schema";
import type { MetadataResult } from "@/lib/affiliate/metadata-fetcher";

export type DateRange = {
  from: string; // YYYY-MM-DD
  to: string;
};

export type MetricSnapshotInput = {
  date: string;
  clicks: number;
  orders: number;
  revenueCents: number;
  commissionCents: number;
  source: "api" | "import" | "manual" | "clicks";
  rawRef?: string | null;
};

export type AdapterStatus = {
  platformKey: AffiliatePlatformKey;
  configured: boolean;
  envKeys: string[];
  syncMode: "api" | "import" | "clicks" | "none";
  message: string;
};

export interface AffiliatePlatformAdapter {
  platformKey: AffiliatePlatformKey;
  envKeys: string[];
  syncMode: AdapterStatus["syncMode"];
  validateCredentials(): Promise<boolean>;
  fetchProductMetadata?(url: string): Promise<MetadataResult>;
  syncMetrics(range: DateRange): Promise<MetricSnapshotInput[]>;
}
