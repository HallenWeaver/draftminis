## 1. Schema & lib

- [x] 1.1 Add `affiliate_product_reports` to schema + migrate
- [x] 1.2 Add `src/lib/affiliate/reports.ts` helpers

## 2. API & middleware

- [x] 2.1 `POST /api/affiliate-products/[id]/report` (public, rate limit, honeypot)
- [x] 2.2 `PATCH /api/affiliate-reports/[id]` (admin resolve/dismiss)
- [x] 2.3 Allow public report POST in middleware + matcher

## 3. Public UI

- [x] 3.1 Restructure card: Report control + panel/dialog
- [x] 3.2 Add `affiliates.report*` strings to `messages/pt.json`

## 4. Admin UI

- [x] 4.1 `/admin/affiliates/issues` queue list with Resolve/Dismiss
- [x] 4.2 Nav link “Aff. issues” in admin layout
