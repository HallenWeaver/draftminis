import { z } from "zod";

export const EXPORT_SCHEMA_VERSION = 4;

export const exportPhotoSchema = z.object({
  id: z.number().int().positive(),
  car_id: z.number().int().positive().nullable(),
  group_id: z.number().int().positive().nullable(),
  storage_key: z.string().min(1),
  thumbnail_key: z.string().nullable(),
  sort_order: z.number().int(),
});

export const exportCarSchema = z.object({
  id: z.number().int().positive(),
  diecastBrand: z.string().min(1),
  make: z.string().min(1),
  model: z.string().min(1),
  bodyType: z.string().nullable().optional(),
  colorKey: z.string().nullable().optional(),
  colorKeySecondary: z.string().nullable().optional(),
  colorFinish: z.string().nullable().optional(),
  colorName: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  productSeries: z.string().nullable().optional(),
  releaseYear: z.number().int().nullable().optional(),
  acquiredYear: z.number().int().nullable().optional(),
  scale: z.string().nullable().optional(),
  castingName: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const exportGroupSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  groupType: z.enum(["pack", "bundle", "theme_set"]),
  diecastBrand: z.string().min(1),
  releaseYear: z.number().int().nullable().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const exportLinkSchema = z.object({
  group_id: z.number().int().positive(),
  car_id: z.number().int().positive(),
});

export const exportAffiliateProductSchema = z.object({
  id: z.number().int().positive(),
  platformId: z.number().int().positive(),
  category: z.string(),
  status: z.string(),
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  priceCents: z.number().int().nullable().optional(),
  originalPriceCents: z.number().int().nullable().optional(),
  currency: z.string().optional(),
  imageUrl: z.string().nullable().optional(),
  affiliateUrl: z.string().min(1),
  externalProductId: z.string().nullable().optional(),
  trackingTag: z.string().nullable().optional(),
  submitterName: z.string().nullable().optional(),
  submitterEmail: z.string().nullable().optional(),
  submitterNote: z.string().nullable().optional(),
  adminNotes: z.string().nullable().optional(),
  metadataSource: z.string().optional(),
  lastFetchedAt: z.string().nullable().optional(),
  lastPriceSyncAt: z.string().nullable().optional(),
  reviewedAt: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const exportAffiliateReportSchema = z.object({
  id: z.number().int().positive(),
  productId: z.number().int().positive(),
  reason: z.string(),
  note: z.string().nullable().optional(),
  status: z.string(),
  adminNotes: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  resolvedAt: z.string().nullable().optional(),
});

export const exportAffiliateMetricSnapshotSchema = z.object({
  id: z.number().int().positive(),
  platformId: z.number().int().positive(),
  date: z.string().min(1),
  clicks: z.number().int(),
  orders: z.number().int(),
  revenueCents: z.number().int(),
  commissionCents: z.number().int(),
  source: z.string(),
  rawRef: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

export const exportPayloadSchema = z.object({
  schema_version: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  exported_at: z.string(),
  cars: z.array(exportCarSchema),
  collection_groups: z.array(exportGroupSchema),
  collection_group_cars: z.array(exportLinkSchema),
  photos: z.array(exportPhotoSchema),
  affiliate_products: z.array(exportAffiliateProductSchema).optional(),
  affiliate_metric_snapshots: z
    .array(exportAffiliateMetricSnapshotSchema)
    .optional(),
  affiliate_product_reports: z.array(exportAffiliateReportSchema).optional(),
});

export type ExportPayload = z.infer<typeof exportPayloadSchema>;
export type ExportPhoto = z.infer<typeof exportPhotoSchema>;
export type ExportCar = z.infer<typeof exportCarSchema>;
export type ExportGroup = z.infer<typeof exportGroupSchema>;
