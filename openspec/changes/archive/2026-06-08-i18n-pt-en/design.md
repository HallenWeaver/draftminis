## Context

DraftMinis is a Next.js App Router app on Fly.io with SQLite. The **entire public visitor experience** is English-only today (`lang="en"`)—homepage, filters, detail pages, footer, and metadata. The owner is Brazilian and the primary audience is Brazilian; this change internationalizes that public surface with **pt** (default) and **en**.

Car `color` is free text, which would break filters once color labels are translated (stored "Red" vs displayed "Vermelho"). Refactoring color to a key-based vocabulary is **part of** this i18n effort, not its purpose. `body_type` and `group_type` already use stable keys and only need display translation.

Recent patterns in the codebase (`diecast_brands` lookup, `body_types` seed, `GROUP_TYPE_LABELS`) inform the color vocabulary approach.

## Goals / Non-Goals

**Goals:**

- **Full public i18n** in **pt** (default) and **en** via URL prefixes `/pt` and `/en`; `/` redirects to `/pt`
- `next-intl` message catalogs covering all public visitor-facing strings (browse, detail, footer, metadata)
- Locale switcher in public header; `html lang` reflects active locale (`pt-BR`, `en`)
- Translate controlled vocabulary labels (`body_type`, `group_type`, color/finish) at display time
- **Color vocabulary refactor** (enabling i18n): curated **17-color** lookup, optional **finish** keys (`metallic`, `matte`, `metalflake`, `chrome`, `spectraflame`, `clear`), optional **paint name** (`color_name`, detail-only); filters/facets on keys; composed inline display phrase on detail pages
- Admin stays English: three color fields (Color select, Finish select, Paint name text input)
- Migrate legacy `cars.color` text to new fields; bump export schema version

**Non-Goals:**

- Admin UI translation
- light/dark color variants
- `color_name` in search or facets
- Locales beyond pt and en
- Translating make/model/notes/brands

## Decisions

### 1. i18n library and routing: `next-intl` with `[locale]` segment

**Choice:** Add `next-intl`; move public pages under `src/app/[locale]/`; keep `src/app/admin/` and `src/app/api/` outside locale routing.

**Rationale:** Well-supported App Router pattern; middleware handles default redirect and prefix validation.

**Alternatives:** Cookie-only locale without URL prefix—rejected (worse SEO/shareable links).

```
Request flow:
  /           → 302 /pt
  /cars/42    → 302 /pt/cars/42
  /pt/...     → pt messages, lang=pt-BR
  /en/...     → en messages, lang=en
  /admin/*    → English, no prefix
  /api/*      → locale-agnostic (keys only)
```

### 2. Admin language: English only

**Choice:** No `[locale]` on admin; labels remain hardcoded English.

**Rationale:** Single admin user; halves translation surface.

### 3. Color storage: composed keys + paint name

**Choice:**

| Column | Values | Searchable |
|--------|--------|------------|
| `color_key` | FK to `car_colors.key` (18 seeds) | Yes — filters match primary only |
| `color_key_secondary` | optional second hue for two-tone/livery | No (display only; primary drives filters) |
| `color_finish` | `metallic` \| `matte` \| `metalflake` \| `chrome` \| `spectraflame` \| `clear` \| null | Yes |
| `color_name` | free text, trimmed | No (detail only) |

**Color seed keys:** `black`, `gray`, `white`, `red`, `orange`, `yellow`, `gold`, `green`, `teal`, `blue`, `purple`, `pink`, `brown`, `beige`, `silver`, `zamac`, `ivory`, `multicolor`

**Finish seed keys:** `metallic`, `matte`, `metalflake`, `chrome`, `spectraflame`, `clear`

**Rationale:** Separates hue (color_key) from factory finish effects. Clear/translucent bodies are a finish, not a hue. Chrome, metalflake, and spectraflame are common diecast collector terms. Paint name captures OEM names without translation.

**Validation:** `color_key` required when any color is set, except `color_finish=clear` may stand alone (transparent body). Null `color_finish` = standard gloss (no modifier in composed phrase).

**Alternatives:** Flat enum of all combinations—rejected (combinatorial explosion). light/dark variant—rejected (subjective). Violet as separate hue—dropped (overlap with purple).

### 4. Public display: inline phrase + separate paint name row

**Choice:** Compose finish + base color in one inline phrase when set:

| Case | pt example | en example |
|------|------------|------------|
| color only | Vermelho | Red |
| + metallic | Vermelho metalizado | Metallic red |
| + matte | Vermelho fosco | Matte red |
| + metalflake | Vermelho metalflake | Metalflake red |
| + chrome | Prata cromada | Chrome silver |
| + spectraflame | Vermelho spectraflame | Spectraflame red |
| clear only (no color_key) | Translúcido | Clear |

When `color_name` is set, show a second metadata row:

- pt label: **Nome da Cor**
- en label: **Paint name**
- value: as stored (no translation)

**ZAMAC:** `color_key=zamac`; finish typically null; phrase is just "ZAMAC".

### 5. API filter params

**Choice:** Replace `?color=` with `?color_key=` and add `?color_finish=`. Facets return arrays of keys (`colors`, `colorFinishes`). Public UI translates labels from message files.

**Rationale:** Filters stay locale-independent.

### 6. Body type and group type labels

**Choice:** Keep English keys in DB (`Coupe`, `pack`); translate labels via `messages/{locale}.json` namespaces `bodyTypes.*` and `groupTypes.*`.

**Rationale:** No body_type migration required.

### 7. Legacy URL redirects

**Choice:** Middleware redirects unprefixed public paths (`/cars/*`, `/groups/*`, `/`) to `/pt/...`.

**Rationale:** Preserves bookmarks and Instagram links after deploy.

### 8. Export schema bump

**Choice:** Increment `schema_version`; car objects export `color_key`, `color_finish`, `color_name`; stop exporting legacy `color`. Import accepts older backups: map `color` → `color_key` when possible, else `color_name`.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Large file move (`app/` → `app/[locale]/`) | Mechanical move; verify middleware matcher excludes admin/api |
| Incomplete color migration | Mapping table for common EN/PT strings; unmapped → `color_name` |
| Duplicate filter labels in pt/en message files | Single source for color keys in `car_colors` table; labels only in JSON |
| Admin "View on site" links wrong locale | Default to `/pt/cars/[id]` or pass locale query |
| `next-intl` + existing auth middleware | Compose middleware or ordered execution |

## Migration Plan

1. Add `car_colors` table + seed 17 colors; document finish keys in code (no separate table for v1)
2. Add `color_key`, `color_finish`, `color_name` columns to `cars`
3. Run one-time data migration script mapping legacy `color` → new fields
4. Drop index on `cars.color`; add indexes on `color_key`, `color_finish`
5. Deploy i18n routing + API changes
6. Remove legacy `color` column after verification (or keep nullable unused briefly)
7. Run `db:migrate` + seed on Fly entrypoint (existing pattern)

**Rollback:** Revert deploy; DB columns additive until legacy column removed—keep backup before migration.

## Open Questions

- None blocking—paint name labels confirmed: **Paint name** (en) / **Nome da Cor** (pt).
