import { relations, sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const bodyTypes = sqliteTable("body_types", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const diecastBrands = sqliteTable("diecast_brands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const carColors = sqliteTable("car_colors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
});

export const cars = sqliteTable(
  "cars",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    diecastBrand: text("diecast_brand").notNull(),
    make: text("make").notNull(),
    model: text("model").notNull(),
    bodyType: text("body_type"),
    colorKey: text("color_key"),
    colorKeySecondary: text("color_key_secondary"),
    colorFinish: text("color_finish"),
    colorName: text("color_name"),
    productSeries: text("product_series"),
    releaseYear: integer("release_year"),
    acquiredYear: integer("acquired_year"),
    scale: text("scale"),
    castingName: text("casting_name"),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [
    index("cars_diecast_brand_idx").on(t.diecastBrand),
    index("cars_make_idx").on(t.make),
    index("cars_model_idx").on(t.model),
    index("cars_body_type_idx").on(t.bodyType),
    index("cars_color_key_idx").on(t.colorKey),
    index("cars_color_finish_idx").on(t.colorFinish),
    index("cars_product_series_idx").on(t.productSeries),
    index("cars_release_year_idx").on(t.releaseYear),
    index("cars_acquired_year_idx").on(t.acquiredYear),
  ],
);

export const collectionGroups = sqliteTable(
  "collection_groups",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    groupType: text("group_type", {
      enum: ["pack", "bundle", "theme_set"],
    }).notNull(),
    diecastBrand: text("diecast_brand").notNull(),
    releaseYear: integer("release_year"),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [
    index("groups_type_idx").on(t.groupType),
    index("groups_brand_idx").on(t.diecastBrand),
    index("groups_name_idx").on(t.name),
    index("groups_release_year_idx").on(t.releaseYear),
  ],
);

export const collectionGroupCars = sqliteTable(
  "collection_group_cars",
  {
    groupId: integer("group_id")
      .notNull()
      .references(() => collectionGroups.id, { onDelete: "cascade" }),
    carId: integer("car_id")
      .notNull()
      .references(() => cars.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.carId] })],
);

export const photos = sqliteTable("photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  carId: integer("car_id").references(() => cars.id, { onDelete: "cascade" }),
  groupId: integer("group_id").references(() => collectionGroups.id, {
    onDelete: "cascade",
  }),
  storageKey: text("storage_key").notNull().unique(),
  thumbnailKey: text("thumbnail_key"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const carsRelations = relations(cars, ({ many }) => ({
  photos: many(photos),
  groupLinks: many(collectionGroupCars),
}));

export const collectionGroupsRelations = relations(
  collectionGroups,
  ({ many }) => ({
    photos: many(photos),
    carLinks: many(collectionGroupCars),
  }),
);

export const collectionGroupCarsRelations = relations(
  collectionGroupCars,
  ({ one }) => ({
    group: one(collectionGroups, {
      fields: [collectionGroupCars.groupId],
      references: [collectionGroups.id],
    }),
    car: one(cars, {
      fields: [collectionGroupCars.carId],
      references: [cars.id],
    }),
  }),
);

export const photosRelations = relations(photos, ({ one }) => ({
  car: one(cars, { fields: [photos.carId], references: [cars.id] }),
  group: one(collectionGroups, {
    fields: [photos.groupId],
    references: [collectionGroups.id],
  }),
}));

export type Car = typeof cars.$inferSelect;
export type NewCar = typeof cars.$inferInsert;
export type CollectionGroup = typeof collectionGroups.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type GroupType = "pack" | "bundle" | "theme_set";

export const AFFILIATE_PLATFORM_KEYS = [
  "amazon_br",
  "americanas",
  "magalu",
  "mercado_livre",
  "aliexpress",
  "tiktok_shop",
] as const;

export type AffiliatePlatformKey = (typeof AFFILIATE_PLATFORM_KEYS)[number];

export const AFFILIATE_CATEGORIES = [
  "diecast",
  "accessory",
  "tool",
  "display",
  "other",
] as const;

export type AffiliateCategory = (typeof AFFILIATE_CATEGORIES)[number];

export const AFFILIATE_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "archived",
] as const;

export type AffiliateStatus = (typeof AFFILIATE_STATUSES)[number];

export const AFFILIATE_REPORT_REASONS = [
  "broken_link",
  "sale_ended",
  "wrong_price",
  "other",
] as const;

export type AffiliateReportReason = (typeof AFFILIATE_REPORT_REASONS)[number];

export const AFFILIATE_REPORT_STATUSES = [
  "open",
  "resolved",
  "dismissed",
] as const;

export type AffiliateReportStatus = (typeof AFFILIATE_REPORT_STATUSES)[number];

export const affiliatePlatforms = sqliteTable("affiliate_platforms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const affiliateProducts = sqliteTable(
  "affiliate_products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    platformId: integer("platform_id")
      .notNull()
      .references(() => affiliatePlatforms.id),
    category: text("category", { enum: AFFILIATE_CATEGORIES }).notNull(),
    status: text("status", { enum: AFFILIATE_STATUSES })
      .notNull()
      .default("pending"),
    title: text("title").notNull(),
    description: text("description"),
    priceCents: integer("price_cents"),
    originalPriceCents: integer("original_price_cents"),
    currency: text("currency").notNull().default("BRL"),
    imageUrl: text("image_url"),
    affiliateUrl: text("affiliate_url").notNull(),
    externalProductId: text("external_product_id"),
    trackingTag: text("tracking_tag"),
    submitterName: text("submitter_name"),
    submitterEmail: text("submitter_email"),
    submitterNote: text("submitter_note"),
    adminNotes: text("admin_notes"),
    metadataSource: text("metadata_source", {
      enum: ["manual", "fetched", "api"],
    })
      .notNull()
      .default("manual"),
    lastFetchedAt: text("last_fetched_at"),
    lastPriceSyncAt: text("last_price_sync_at"),
    reviewedAt: text("reviewed_at"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [
    index("affiliate_products_status_idx").on(t.status),
    index("affiliate_products_platform_idx").on(t.platformId),
    index("affiliate_products_category_idx").on(t.category),
    index("affiliate_products_title_idx").on(t.title),
  ],
);

export const affiliateClicks = sqliteTable(
  "affiliate_clicks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productId: integer("product_id")
      .notNull()
      .references(() => affiliateProducts.id, { onDelete: "cascade" }),
    clickedAt: text("clicked_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    referrer: text("referrer"),
    userAgent: text("user_agent"),
    locale: text("locale"),
  },
  (t) => [
    index("affiliate_clicks_product_idx").on(t.productId),
    index("affiliate_clicks_clicked_at_idx").on(t.clickedAt),
  ],
);

export const affiliateProductReports = sqliteTable(
  "affiliate_product_reports",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productId: integer("product_id")
      .notNull()
      .references(() => affiliateProducts.id, { onDelete: "cascade" }),
    reason: text("reason", { enum: AFFILIATE_REPORT_REASONS }).notNull(),
    note: text("note"),
    status: text("status", { enum: AFFILIATE_REPORT_STATUSES })
      .notNull()
      .default("open"),
    adminNotes: text("admin_notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
    resolvedAt: text("resolved_at"),
  },
  (t) => [
    index("affiliate_reports_product_idx").on(t.productId),
    index("affiliate_reports_status_idx").on(t.status),
  ],
);

export const affiliatePlatformCredentials = sqliteTable(
  "affiliate_platform_credentials",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    platformId: integer("platform_id")
      .notNull()
      .references(() => affiliatePlatforms.id)
      .unique(),
    envKeyNames: text("env_key_names").notNull(),
    configuredAt: text("configured_at"),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
);

export const affiliateMetricSnapshots = sqliteTable(
  "affiliate_metric_snapshots",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    platformId: integer("platform_id")
      .notNull()
      .references(() => affiliatePlatforms.id),
    date: text("date").notNull(),
    clicks: integer("clicks").notNull().default(0),
    orders: integer("orders").notNull().default(0),
    revenueCents: integer("revenue_cents").notNull().default(0),
    commissionCents: integer("commission_cents").notNull().default(0),
    source: text("source", {
      enum: ["api", "import", "manual", "clicks"],
    }).notNull(),
    rawRef: text("raw_ref"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [
    index("affiliate_metrics_platform_date_idx").on(t.platformId, t.date),
  ],
);

export const affiliatePlatformsRelations = relations(
  affiliatePlatforms,
  ({ many }) => ({
    products: many(affiliateProducts),
    metricSnapshots: many(affiliateMetricSnapshots),
  }),
);

export const affiliateProductsRelations = relations(
  affiliateProducts,
  ({ one, many }) => ({
    platform: one(affiliatePlatforms, {
      fields: [affiliateProducts.platformId],
      references: [affiliatePlatforms.id],
    }),
    clicks: many(affiliateClicks),
    reports: many(affiliateProductReports),
  }),
);

export const affiliateClicksRelations = relations(affiliateClicks, ({ one }) => ({
  product: one(affiliateProducts, {
    fields: [affiliateClicks.productId],
    references: [affiliateProducts.id],
  }),
}));

export const affiliateProductReportsRelations = relations(
  affiliateProductReports,
  ({ one }) => ({
    product: one(affiliateProducts, {
      fields: [affiliateProductReports.productId],
      references: [affiliateProducts.id],
    }),
  }),
);

export type AffiliatePlatform = typeof affiliatePlatforms.$inferSelect;
export type AffiliateProduct = typeof affiliateProducts.$inferSelect;
export type NewAffiliateProduct = typeof affiliateProducts.$inferInsert;
export type AffiliateClick = typeof affiliateClicks.$inferSelect;
export type AffiliateProductReport = typeof affiliateProductReports.$inferSelect;
export type AffiliateMetricSnapshot =
  typeof affiliateMetricSnapshots.$inferSelect;
