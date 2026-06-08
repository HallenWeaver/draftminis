## Why

DraftMinis serves a primarily Brazilian audience, but the entire public site is English-only—homepage, browse filters, detail pages, footer, metadata, and empty states. Internationalizing the public app with **Portuguese as the default** and **English as a secondary** locale is the goal of this change.

Free-text car `color` is not the motivation; it is one **blocker** for correct i18n. Stored display strings (e.g. "Red" vs "Vermelho") would break filters and facets once labels are translated. This change therefore includes a curated, key-based color model alongside the broader locale work so search stays consistent across languages. Other controlled vocabulary (`body_type`, `group_type`) is translated at display time without schema changes.

## What Changes

### Public internationalization (primary scope)

- Add **public i18n** with `next-intl`: default locale **pt**, secondary **en**, URL prefixes `/pt` and `/en`, and `/` redirecting to `/pt`.
- **Localize all public visitor-facing UI**: homepage hero, featured strip, search form, filter labels, chips, pagination, empty/no-results states, car and group detail pages, footer, collection stats labels, and locale-aware metadata/OG copy.
- Add a **locale switcher** on public pages; set `html lang` per active locale (`pt-BR`, `en`).
- Translate **controlled vocabulary labels** on public pages (`body_type`, `group_type`, color/finish keys) via message catalogs; keep DB keys and user content (make, model, notes, diecast brands) unchanged.
- Keep **`/admin` in English only** (no locale segment).
- **BREAKING**: Public URLs move under `/pt/...` and `/en/...`; legacy unprefixed paths redirect to `/pt/...`.

### Color vocabulary (enabling scope for i18n)

- Replace free-text `cars.color` with **`color_key`** (curated lookup), optional **`color_finish`** (curated finish keys), and optional **`color_name`** (OEM paint name, detail-only, not searchable).
- Seed **17 base colors**: black, gray, white, red, orange, yellow, gold, green, teal, blue, purple, pink, brown, beige, silver, zamac, ivory.
- Seed **6 finish keys**: `metallic`, `matte`, `metalflake`, `chrome`, `spectraflame`, `clear` (transparent/translucent body). Null finish means standard gloss. `clear` finish MAY be set without a `color_key`.
- Display composed color on public detail pages as an **inline phrase** (e.g. pt: "Vermelho metalizado", en: "Metallic red"); show **Paint name** / **Nome da Cor** on a separate row when `color_name` is set.
- Extend public filters and facets with **`color_key`** and **`color_finish`** query params (keys in API, translated labels in UI).
- One-time **migration** from existing `color` text to `color_key` where mappable; unmapped values may move to `color_name`.
- **BREAKING**: API filter param `color` becomes `color_key` (and adds `color_finish`).

## Capabilities

### New Capabilities

- `i18n`: Locale routing, message catalogs (pt/en), middleware, locale switcher, and translation of the full public visitor experience.

### Modified Capabilities

- `public-browse`: Locale-prefixed routes, localized browse/filter/detail UI, legacy redirects, color_key + color_finish filters.
- `car-management`: Curated color vocabulary (to support locale-safe color display and search), paint name field, admin color selects (English), migration from legacy `color`.
- `site-branding`: Per-locale `html lang`, public metadata/OG copy, locale switcher in header.
- `data-export`: Export/import includes `color_key`, `color_finish`, and `color_name`; migrates away from legacy `color` field in backup schema.

## Impact

- **Dependencies:** `next-intl` (or equivalent App Router i18n library)
- **App structure:** `src/app/[locale]/` for all public pages; `src/app/admin/` unchanged; `src/middleware.ts` locale detection + redirects
- **Messages:** `messages/pt.json`, `messages/en.json` covering full public UI and vocabulary labels
- **Database:** `car_colors` lookup table; `cars` columns `color_key`, `color_finish`, `color_name` (color refactor supports i18n-safe filters)
- **API:** `/api/cars`, `/api/facets` filter params for color keys/finishes; locale-agnostic responses
- **Import/export:** `src/lib/export.ts`, `src/lib/import.ts`, backup schema version bump

## Non-Goals

- Translating admin UI (English only)
- Translating user-authored content (make, model, notes, product series, diecast brand names)
- Color variant shades (light/dark)—deferred; finish only
- `color_name` in search, facets, or filters
- Additional locales beyond pt and en
- Auto-detect locale from IP or browser without URL prefix + switcher
