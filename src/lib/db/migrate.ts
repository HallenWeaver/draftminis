import fs from "fs";
import path from "path";
import { sqlite } from "./index";

const migrationsDir = path.join(process.cwd(), "drizzle");

function migrate() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS body_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS diecast_brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      diecast_brand TEXT NOT NULL,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      body_type TEXT,
      color TEXT,
      product_series TEXT,
      release_year INTEGER,
      acquired_year INTEGER,
      scale TEXT,
      casting_name TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS collection_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      group_type TEXT NOT NULL,
      diecast_brand TEXT NOT NULL,
      release_year INTEGER,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS collection_group_cars (
      group_id INTEGER NOT NULL REFERENCES collection_groups(id) ON DELETE CASCADE,
      car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
      PRIMARY KEY (group_id, car_id)
    );

    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      car_id INTEGER REFERENCES cars(id) ON DELETE CASCADE,
      group_id INTEGER REFERENCES collection_groups(id) ON DELETE CASCADE,
      storage_key TEXT NOT NULL UNIQUE,
      thumbnail_key TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS cars_diecast_brand_idx ON cars(diecast_brand);
    CREATE INDEX IF NOT EXISTS cars_make_idx ON cars(make);
    CREATE INDEX IF NOT EXISTS cars_model_idx ON cars(model);
    CREATE INDEX IF NOT EXISTS cars_body_type_idx ON cars(body_type);
    CREATE INDEX IF NOT EXISTS cars_product_series_idx ON cars(product_series);
    CREATE INDEX IF NOT EXISTS cars_release_year_idx ON cars(release_year);
    CREATE INDEX IF NOT EXISTS cars_acquired_year_idx ON cars(acquired_year);
    CREATE INDEX IF NOT EXISTS groups_type_idx ON collection_groups(group_type);
    CREATE INDEX IF NOT EXISTS groups_brand_idx ON collection_groups(diecast_brand);
    CREATE INDEX IF NOT EXISTS groups_name_idx ON collection_groups(name);
    CREATE INDEX IF NOT EXISTS groups_release_year_idx ON collection_groups(release_year);
  `);

  const carColumns = sqlite
    .prepare("PRAGMA table_info(cars)")
    .all() as { name: string }[];
  if (!carColumns.some((c) => c.name === "color")) {
    sqlite.exec("ALTER TABLE cars ADD COLUMN color TEXT");
    console.log("Added cars.color column.");
  }

  sqlite.exec(
    "CREATE INDEX IF NOT EXISTS cars_color_idx ON cars(color)",
  );

  if (fs.existsSync(migrationsDir)) {
    console.log("Migrations folder present; base schema applied.");
  }
  console.log("Database migrated successfully.");
}

migrate();
