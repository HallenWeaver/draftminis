## Context

DraftMinis affiliate cards navigate directly to the store via `/api/affiliate/out/[id]`. Link rot and ended discounts are inevitable; visitors should be able to flag issues without leaving the grid. Product stay-live-until-admin is intentional to avoid vandalism / false positives.

## Goals / Non-Goals

**Goals:**
- One-click entry from the card into a short report form
- Reliable admin inbox of open issues
- Abuse resistance comparable to public product submit

**Non-Goals:**
- Auto-archiving or status flips from visitor reports
- Email/Slack notifications
- Captcha beyond honeypot
- Report export

## Decisions

1. **Card entry with stopPropagation / restructuring** — Wrap card as a container with an `<a>` for buy navigation and a sibling Report button (avoid invalid nested interactive in `<a>`).
2. **Notify only** — `createReport` never changes `affiliate_products.status`.
3. **Queue path `/admin/affiliates/issues`** — Avoid collision with analytics `/admin/affiliates/reports`.
4. **Reasons as enum** — `broken_link | sale_ended | wrong_price | other` for quick triage.
5. **Rate limit `report:{ip}` ~5/hour** + honeypot field `website` (empty).

## Risks / Trade-offs

- [Storefront share pages] → Title may drift after admin refetch; report still points at product id — acceptable.
- [Spam] → Rate limit + honeypot; admin can dismiss duplicates.

## Migration Plan

- Idempotent `CREATE TABLE IF NOT EXISTS affiliate_product_reports` in `migrate.ts`.
- No backfill required.
