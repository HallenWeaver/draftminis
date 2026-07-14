## Why

Affiliate store links and promotions expire. Visitors need a low-friction way to flag broken links or dead sales so the owner can fix or archive products without relying on email.

## What Changes

- Public **Report** control on affiliate product cards (does not follow the store link).
- Visitors choose a reason (`broken_link`, `sale_ended`, `wrong_price`, `other`) plus optional note.
- Reports create **notify-only** queue rows — product stays publicly approved until the admin acts.
- Admin queue at `/admin/affiliates/issues` with Resolve / Dismiss.
- Abuse controls: IP rate limit + honeypot (same pattern as public URL submit).

## Capabilities

### New Capabilities

- `affiliate-issue-reports`: Visitor reporting of broken links / bad promotions and admin issue queue.

### Modified Capabilities

- None (analytics “reports” pages unchanged).

## Impact

- Schema: `affiliate_product_reports` table
- Public: card UI + `POST /api/affiliate-products/[id]/report`
- Admin: `/admin/affiliates/issues`, `PATCH /api/affiliate-reports/[id]`, nav link
- Middleware: allow unauthenticated report POST
- i18n: pt strings under `affiliates.report*`
