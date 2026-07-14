## Why

DraftMinis is a personal diecast collection catalog with a primarily Brazilian audience. Monetizing adjacent commerce via affiliate links is a natural extension. As the site grows beyond a single catalog homepage, visitors need a clear brand entry point with two destinations: the collection and the affiliate recommendations hub.

## What Changes

### Site information architecture
- Replace catalog-as-homepage with a **brand landing** at `/pt` and `/en`.
- Move collection browse (featured, search, filters, grid) to **`/collection`**.
- Header nav: Collection / Coleção + Afiliados (pt); logo returns to landing.

### Public affiliate section (pt only)
- `/pt/afiliados` browse with search/filters; card click goes **directly to the marketplace** via tracked `/api/affiliate/out/[id]`.
- Public link submission → `pending` only.
- Optional detail page may remain for admin/deep links.

### Admin affiliate management
- Moderation queue, CRUD, dashboard/reports/settings stubs (as already implemented on the feature branch).

### Data and integrations
- Affiliate tables, hybrid metadata fetch, six platforms incl. TikTok Shop, export v4.
- Platform analytics adapters deferred to later phases.

## Capabilities

### New Capabilities
- `affiliate-marketplace`: pt-only public browse, submit, click redirect, domain model.
- `affiliate-admin`: Admin moderation and CRUD.
- `affiliate-analytics`: Click aggregates and future platform adapters.

### Modified Capabilities
- `public-browse`: Catalog moves to `/colecao`; home becomes landing.
- `site-branding` / `i18n`: Landing copy, nav labels, dual-path CTAs.
- `data-export`: Export/import v4 includes affiliate products.

## Impact
- Routes under `src/app/[locale]/`, header, messages pt/en.
- Existing affiliate work on `feature/affiliate-marketplace`.
- No change to admin English-only policy.

## Non-Goals
- Redesigning the entire visual identity from scratch
- English affiliate section
- Full checkout on DraftMinis
