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
