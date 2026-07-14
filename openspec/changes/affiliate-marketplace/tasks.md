## 1. Database and domain layer

- [x] 1.1 Add affiliate tables to `schema.ts` (platforms, products, clicks, credentials, metric_snapshots)
- [x] 1.2 Add idempotent migrations in `migrate.ts` for affiliate tables and indexes
- [x] 1.3 Seed six platforms and five categories in `seed.ts`
- [x] 1.4 Create `src/lib/affiliate/platforms.ts` (URL detection, platform keys, host allowlist)
- [x] 1.5 Create `src/lib/affiliate/products.ts` (list, get, create, update, delete, search, pagination)
- [x] 1.6 Create `src/lib/affiliate/metadata-fetcher.ts` (OG fallback + stub API hooks)
- [x] 1.7 Create `src/lib/affiliate/clicks.ts` (log click, aggregate counts)

## 2. API routes

- [x] 2.1 `GET /api/affiliate-products` — public approved list; admin all statuses
- [x] 2.2 `GET /api/affiliate-products/[id]` — public if approved; admin always
- [x] 2.3 `POST /api/affiliate-products/submit` — public pending create with rate limit + honeypot
- [x] 2.4 `POST/PATCH/DELETE /api/affiliate-products/[id]` — admin CRUD
- [x] 2.5 `POST /api/affiliate-products/[id]/refetch` — admin metadata re-fetch
- [x] 2.6 `GET /api/affiliate/out/[id]` — click log + redirect
- [x] 2.7 Update `middleware.ts` matcher for affiliate API mutation guards and `/en/afiliados` redirect

## 3. Public UI (pt only)

- [x] 3.1 Add `affiliates` namespace to `messages/pt.json`
- [x] 3.2 Create `src/app/[locale]/afiliados/page.tsx` with locale guard
- [x] 3.3 Create `src/components/affiliates-page.tsx` (search, filters, grid, submit form, disclosure)
- [x] 3.4 Create `src/components/affiliate-product-card.tsx`
- [x] 3.5 Create `src/app/[locale]/afiliados/[id]/page.tsx` detail page
- [x] 3.6 Add pt-only affiliate nav link in `header.tsx`

## 4. Admin UI

- [x] 4.1 Add affiliate nav links to `admin/layout.tsx`
- [x] 4.2 Create `/admin/affiliates` list page + `admin-affiliates-list.tsx`
- [x] 4.3 Create `/admin/affiliates/pending` moderation queue
- [x] 4.4 Create `/admin/affiliates/new` and `[id]` with `admin-affiliate-form.tsx`
- [x] 4.5 Create stub `/admin/affiliates/dashboard` (click counts)
- [x] 4.6 Create stub `/admin/affiliates/reports` and `/admin/affiliates/settings` pages

## 5. Export and verification

- [x] 5.1 Bump export schema to v4; include affiliate products in export/import
- [x] 5.2 Run `npm run db:migrate && npm run db:seed && npm run build`
- [x] 5.3 Manual smoke test: browse, detail, submit, admin approve flow

## 5b. Site IA — landing + collection move

- [x] 5b.1 Create `/[locale]/collection` page hosting current HomePage catalog browse
- [x] 5b.2 Replace `/[locale]` homepage with brand landing (DraftMinis + CTAs to Collection and Afiliados)
- [x] 5b.3 Update header nav: logo → home; Collection → `/collection`; Afiliados remains pt-only
- [x] 5b.4 Update car/group detail “back” links from `/` to `/collection`
- [x] 5b.5 Add `landing` / `nav` / `collection` strings in `messages/pt.json` and `messages/en.json`
- [x] 5b.6 Affiliate card click stays outbound via `/api/affiliate/out/[id]`
- [x] 5b.7 Smoke test: `/pt`, `/en`, `/pt/collection`, `/en/collection`, locale switcher, afiliados CTA

## 6. Analytics (Phase 2)

- [x] 6.1 `GET /api/admin/affiliates/dashboard` with click aggregates
- [x] 6.2 Platform adapter interface + AliExpress / ML / TikTok / Amazon stubs + clicks adapter
- [x] 6.3 Mercado Livre + TikTok Shop adapter status (credential-gated stubs)
- [x] 6.4 `POST /api/admin/affiliates/sync` and import endpoint

## 7. Platform import (Phase 3)

- [x] 7.1 Amazon report CSV import parser (PAAPI live client still future)
- [x] 7.2 Magalu/Americanas CSV import via shared import UI
- [x] 7.3 Reports page with snapshot tables + platform totals
