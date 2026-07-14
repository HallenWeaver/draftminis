import { parseLegacyColorString } from "../car-colors-legacy";
import { sqlite } from "./index";

function migrateLegacyColorColumn() {
  const carColumns = sqlite
    .prepare("PRAGMA table_info(cars)")
    .all() as { name: string }[];

  if (!carColumns.some((c) => c.name === "color_key")) {
    sqlite.exec(`
      ALTER TABLE cars ADD COLUMN color_key TEXT;
      ALTER TABLE cars ADD COLUMN color_finish TEXT;
      ALTER TABLE cars ADD COLUMN color_name TEXT;
    `);
    console.log("Added cars.color_key, color_finish, color_name columns.");
  }

  if (!carColumns.some((c) => c.name === "color")) {
    return;
  }

  const rows = sqlite
    .prepare(
      "SELECT id, color, color_key, color_name FROM cars WHERE color IS NOT NULL AND color != ''",
    )
    .all() as {
    id: number;
    color: string;
    color_key: string | null;
    color_name: string | null;
  }[];

  const update = sqlite.prepare(
    "UPDATE cars SET color_key = ?, color_finish = ?, color_name = ? WHERE id = ?",
  );

  for (const row of rows) {
    if (row.color_key) continue;
    const parsed = parseLegacyColorString(row.color);
    const colorName = parsed.colorName ?? row.color_name;
    update.run(parsed.colorKey, parsed.colorFinish, colorName, row.id);
  }

  console.log("Migrated legacy cars.color values to color_key/finish/name.");

  sqlite.exec(`
    DROP INDEX IF EXISTS cars_color_idx;
    ALTER TABLE cars DROP COLUMN color;
  `);
  console.log("Dropped legacy cars.color column.");
}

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

    CREATE TABLE IF NOT EXISTS car_colors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS cars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      diecast_brand TEXT NOT NULL,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      body_type TEXT,
      color_key TEXT,
      color_key_secondary TEXT,
      color_finish TEXT,
      color_name TEXT,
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

  migrateLegacyColorColumn();

  const carColumnsAfter = sqlite
    .prepare("PRAGMA table_info(cars)")
    .all() as { name: string }[];
  if (!carColumnsAfter.some((c) => c.name === "color_key_secondary")) {
    sqlite.exec("ALTER TABLE cars ADD COLUMN color_key_secondary TEXT");
    console.log("Added cars.color_key_secondary column.");
  }

  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS cars_color_key_idx ON cars(color_key);
    CREATE INDEX IF NOT EXISTS cars_color_finish_idx ON cars(color_finish);
  `);

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS affiliate_platforms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS affiliate_products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform_id INTEGER NOT NULL REFERENCES affiliate_platforms(id),
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      title TEXT NOT NULL,
      description TEXT,
      price_cents INTEGER,
      original_price_cents INTEGER,
      currency TEXT NOT NULL DEFAULT 'BRL',
      image_url TEXT,
      affiliate_url TEXT NOT NULL,
      external_product_id TEXT,
      tracking_tag TEXT,
      submitter_name TEXT,
      submitter_email TEXT,
      submitter_note TEXT,
      admin_notes TEXT,
      metadata_source TEXT NOT NULL DEFAULT 'manual',
      last_fetched_at TEXT,
      last_price_sync_at TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS affiliate_clicks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES affiliate_products(id) ON DELETE CASCADE,
      clicked_at TEXT NOT NULL DEFAULT (datetime('now')),
      referrer TEXT,
      user_agent TEXT,
      locale TEXT
    );

    CREATE TABLE IF NOT EXISTS affiliate_platform_credentials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform_id INTEGER NOT NULL UNIQUE REFERENCES affiliate_platforms(id),
      env_key_names TEXT NOT NULL,
      configured_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS affiliate_metric_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform_id INTEGER NOT NULL REFERENCES affiliate_platforms(id),
      date TEXT NOT NULL,
      clicks INTEGER NOT NULL DEFAULT 0,
      orders INTEGER NOT NULL DEFAULT 0,
      revenue_cents INTEGER NOT NULL DEFAULT 0,
      commission_cents INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL,
      raw_ref TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS affiliate_product_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES affiliate_products(id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      note TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      admin_notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at TEXT
    );

    CREATE INDEX IF NOT EXISTS affiliate_products_status_idx ON affiliate_products(status);
    CREATE INDEX IF NOT EXISTS affiliate_products_platform_idx ON affiliate_products(platform_id);
    CREATE INDEX IF NOT EXISTS affiliate_products_category_idx ON affiliate_products(category);
    CREATE INDEX IF NOT EXISTS affiliate_products_title_idx ON affiliate_products(title);
    CREATE INDEX IF NOT EXISTS affiliate_clicks_product_idx ON affiliate_clicks(product_id);
    CREATE INDEX IF NOT EXISTS affiliate_clicks_clicked_at_idx ON affiliate_clicks(clicked_at);
    CREATE INDEX IF NOT EXISTS affiliate_metrics_platform_date_idx ON affiliate_metric_snapshots(platform_id, date);
    CREATE INDEX IF NOT EXISTS affiliate_reports_product_idx ON affiliate_product_reports(product_id);
    CREATE INDEX IF NOT EXISTS affiliate_reports_status_idx ON affiliate_product_reports(status);
  `);

  const affiliateProductColumns = sqlite
    .prepare("PRAGMA table_info(affiliate_products)")
    .all() as { name: string }[];
  if (
    affiliateProductColumns.length > 0 &&
    !affiliateProductColumns.some((c) => c.name === "original_price_cents")
  ) {
    sqlite.exec(
      "ALTER TABLE affiliate_products ADD COLUMN original_price_cents INTEGER",
    );
    console.log("Added affiliate_products.original_price_cents column.");
  }

  console.log("Database migrated successfully.");
}

migrate();
