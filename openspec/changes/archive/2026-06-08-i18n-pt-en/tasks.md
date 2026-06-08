## 1. Dependencies and i18n foundation

- [x] 1.1 Add `next-intl` and configure `src/i18n/request.ts` (or equivalent) with locales `pt` and `en`, default `pt`
- [x] 1.2 Create `messages/pt.json` and `messages/en.json` with initial namespaces for common UI, `bodyTypes`, `groupTypes`, `colors`, `colorFinishes`
- [x] 1.3 Move public pages under `src/app/[locale]/` (homepage, car/group detail); keep `admin/` and `api/` at root
- [x] 1.4 Update `middleware.ts` for locale prefix routing, `/` → `/pt`, legacy `/cars/*` and `/groups/*` redirects, exclude `/admin` and `/api`
- [x] 1.5 Set `html lang` per locale (`pt-BR`, `en`) server-side via middleware header + root layout
- [x] 1.6 Add locale switcher to public header (preserve path when switching)

## 2. Color vocabulary — database and lib

- [x] 2.1 Add `car_colors` table and seed 17 keys (black, gray, white, red, orange, yellow, gold, green, teal, blue, purple, pink, brown, beige, silver, zamac, ivory); define finish keys (metallic, matte, metalflake, chrome, spectraflame, clear) in `car-colors` lib
- [x] 2.2 Add `cars.color_key`, `cars.color_finish`, `cars.color_name`; migrate legacy `color` data; remove or deprecate `cars.color`
- [x] 2.3 Create `src/lib/car-colors.ts` and `src/lib/car-colors.server.ts` (list keys, validate, composed display helper per locale)
- [x] 2.4 Add color/finish messages to pt/en catalogs (17 base colors, 6 finishes, composed phrase templates including clear-only and chrome cases)

## 3. API and filters

- [x] 3.1 Replace `color` filter with `color_key` and `color_finish` in `buildCarFilters` and `GET /api/cars`
- [x] 3.2 Update `GET /api/facets` to return `colorKeys` and `colorFinishes` from collection data
- [x] 3.3 Update car POST/PATCH validation to require valid `color_key` and optional `color_finish` enum
- [x] 3.4 Update `carToJson` and export/import for `color_key`, `color_finish`, `color_name`; bump `schema_version`; handle legacy `color` on import

## 4. Admin (English)

- [x] 4.1 Replace color text input with Color + Finish dropdowns (6 finishes) and Paint name optional input; allow Color unset when Finish is Clear
- [x] 4.2 Update admin cars list to show composed English color or key
- [x] 4.3 Update admin "View on site" links to `/pt/cars/[id]` default

## 5. Public UI localization

- [x] 5.1 Localize `home-page.tsx` (hero, featured, search form, filter labels, chips, empty states, pagination)
- [x] 5.2 Localize car and group detail pages (metadata labels, back link, composed color, Paint name / Nome da Cor row)
- [x] 5.3 Localize footer, collection stats labels, and shared components (header tagline if applicable)
- [x] 5.4 Translate `body_type` and `group_type` display via message catalogs; keep DB keys unchanged
- [x] 5.5 Wire color and finish filter dropdowns to facet keys with translated labels

## 6. Metadata and branding

- [x] 6.1 Localize default site metadata and OG descriptions per locale in layout/detail `generateMetadata`
- [x] 6.2 Verify locale switcher and theme toggle coexist in header

## 7. Verification

- [x] 7.1 Manual test: `/` redirects to `/pt`; `/en` shows English UI; switcher preserves path
- [x] 7.2 Manual test: color + finish filters work; facets show keys with translated labels
- [x] 7.3 Manual test: detail page shows composed phrase and Paint name / Nome da Cor when set
- [x] 7.4 Manual test: admin saves color_key/finish/name; export/import round-trip
- [x] 7.5 Manual test: legacy `/cars/[id]` redirects to `/pt/cars/[id]`
- [x] 7.6 Run `npm run db:migrate`, `npm run db:seed`, `npm run build`, and `openspec validate i18n-pt-en`
