export const EXPORT_SCHEMA_VERSION = 1;

export interface ExportPayload {
  schema_version: number;
  exported_at: string;
  cars: unknown[];
  collection_groups: unknown[];
  collection_group_cars: { group_id: number; car_id: number }[];
  photos: {
    id: number;
    car_id: number | null;
    group_id: number | null;
    storage_key: string;
    thumbnail_key: string | null;
    sort_order: number;
  }[];
}
