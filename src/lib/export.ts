import { z } from "zod";

export const EXPORT_SCHEMA_VERSION = 3;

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

export const exportPayloadSchema = z.object({
  schema_version: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  exported_at: z.string(),
  cars: z.array(exportCarSchema),
  collection_groups: z.array(exportGroupSchema),
  collection_group_cars: z.array(exportLinkSchema),
  photos: z.array(exportPhotoSchema),
});

export type ExportPayload = z.infer<typeof exportPayloadSchema>;
export type ExportPhoto = z.infer<typeof exportPhotoSchema>;
export type ExportCar = z.infer<typeof exportCarSchema>;
export type ExportGroup = z.infer<typeof exportGroupSchema>;
