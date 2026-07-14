## Context

DraftMinis is a Next.js 16 App Router catalog with SQLite, Google OAuth admin, and pt/en public i18n. All inventory is owner-managed today — no public write endpoints, no moderation workflow. The owner wants a **Brazil-only affiliate product section** to monetize diecast-adjacent commerce without becoming a marketplace operator.

Development runs on feature branch `feature/affiliate-marketplace`; production deploys only on merge to `main`.

## Goals / Non-Goals

**Goals:**

- pt-only public section at `/pt/afiliados` with search, grid, detail, and affiliate disclosure
- Public link submission → `pending` queue; admin approve/reject/edit before publish
- Six platforms: Amazon BR, Americanas, Magazine Luiza, Mercado Livre, AliExpress, TikTok Shop
- Hybrid metadata: URL paste → server fetch (API when credentialed, OG fallback) → admin confirms
- Click-through redirect with server-side logging
- Admin CRUD, moderation queue, dashboard (clicks first; platform metrics phased)
- Export schema v4 including affiliate tables

**Non-Goals:**

- Checkout, shipping, customer service on DraftMinis
- English affiliate pages
- Visitor accounts
- Local image upload (v1 uses external `image_url`)
- Perfect API parity across all six platforms in v1

## Decisions

### 1. Domain model: `affiliate_products` as main entity

**Choice:** Single product table with `status` enum (`pending`, `approved`, `rejected`, `archived`), FK to seeded `affiliate_platforms`, category enum (`diecast`, `accessory`, `tool`, `display`, `other`).

**Rationale:** Mirrors cars entity pattern; simple queries for public (approved + category != other) and admin (all statuses).

**Alternatives:** Separate `submissions` + `products` tables — rejected (unnecessary duplication for personal scale).

### 2. Public write: unauthenticated submit endpoint with abuse controls

**Choice:** `POST /api/affiliate-products/submit` creates only `pending` rows. Rate limit by IP (~5/hour), honeypot field, URL host allowlist for known stores.

**Rationale:** No visitor auth infrastructure exists; pending-only workflow limits spam impact.

### 3. Metadata fetcher: API-first, OG fallback

**Choice:** `src/lib/affiliate/metadata-fetcher.ts` parses URL → detects platform → tries platform API (PAAPI, ML, AliExpress, TikTok Shop) → falls back to OG tags (`og:title`, `og:image`, `product:price:amount`).

**Rationale:** Owner chose hybrid; works without credentials in Phase 1.

### 4. Click tracking via redirect endpoint

**Choice:** `GET /api/affiliate/out/[id]` logs click then 302 to `affiliate_url`. Never expose raw affiliate URLs in HTML without going through redirect (ensures click counts).

**Rationale:** We control click metrics regardless of platform API availability.

### 5. Platform analytics: adapter interface with phased implementations

**Choice:**

```typescript
interface AffiliatePlatformAdapter {
  platformKey: string;
  fetchProductMetadata(url: string): Promise<MetadataResult>;
  syncMetrics(range: DateRange): Promise<MetricSnapshot[]>;
  validateCredentials(): Promise<boolean>;
}
```

Phase 2: AliExpress, Mercado Livre, TikTok Shop APIs + internal click aggregates.  
Phase 3: Amazon XML/CSV import, Magalu/Americanas CSV import.

**Rationale:** User wants platform APIs; honest fallbacks where APIs don't exist (Amazon reports, Magalu/Americanas).

### 6. pt-only routing guard

**Choice:** Pages under `src/app/[locale]/afiliados/` call `notFound()` when `locale !== "pt"`. Middleware redirects `/en/afiliados` → `/pt/afiliados`. Header nav link only when locale is pt.

**Rationale:** Explicit Brazil-only scope; avoids empty English pages.

### 7. Credentials in env vars, not DB

**Choice:** `affiliate_platform_credentials` table stores which env var names are configured per platform; actual secrets in Fly secrets.

**Rationale:** Matches existing ops pattern; no secrets in SQLite backup.

### 8. Export v4

**Choice:** Bump `EXPORT_SCHEMA_VERSION` to 4; include `affiliate_products`, `affiliate_clicks` snapshots in export; exclude credentials table.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| OG fetch blocked by stores | Admin manual override; platform APIs when credentialed |
| Spam submissions | Rate limit, honeypot, pending-only |
| TikTok Shop BR gradual rollout | OG fallback; adapter behind "configured" badge |
| Amazon no reporting REST API | CSV/XML import adapter |
| Price staleness | `last_price_sync_at` badge; admin re-fetch |
| Feature branch drift | Periodic merge/rebase from `main` |

## Migration Plan

1. Deploy on feature branch locally; run `db:migrate` (additive tables only).
2. Merge PR to `main` → Fly auto-deploy runs migrations on container start.
3. Rollback: revert merge; affiliate tables remain but unused (no destructive migration).

## Open Questions

- Exact TikTok Shop URL patterns for BR product links (refine during URL parser implementation).
- Whether to add optional Fly preview app for staging before merge (deferred).
