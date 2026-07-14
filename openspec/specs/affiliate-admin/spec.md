# affiliate-admin Specification

## Purpose
TBD - created by archiving change affiliate-marketplace. Update Purpose after archive.
## Requirements
### Requirement: Admin affiliate product list

The system SHALL provide an authenticated admin page at `/admin/affiliates` listing approved affiliate products with search and pagination.

#### Scenario: Admin views approved products

- **WHEN** an authenticated admin navigates to `/admin/affiliates`
- **THEN** the system displays a searchable paginated list of affiliate products

### Requirement: Admin moderation queue

The system SHALL provide `/admin/affiliates/pending` showing products with `status = pending`. The admin MUST be able to approve, reject, and edit metadata before approval.

#### Scenario: Admin approves pending submission

- **WHEN** an admin reviews a pending product, edits title/price/image/category if needed, and approves
- **THEN** the product `status` becomes `approved` and it becomes eligible for public display (if on-theme)

#### Scenario: Admin rejects submission

- **WHEN** an admin rejects a pending product with optional admin notes
- **THEN** the product `status` becomes `rejected` and it does not appear publicly

### Requirement: Admin affiliate CRUD

The system SHALL allow an authenticated admin to create, edit, archive, and delete affiliate products at `/admin/affiliates/new` and `/admin/affiliates/[id]`. The admin MUST be able to trigger metadata re-fetch for a product URL.

#### Scenario: Admin creates product

- **WHEN** an admin submits a new affiliate URL on `/admin/affiliates/new`
- **THEN** the system fetches metadata and creates a product the admin can save as approved or pending

#### Scenario: Admin deletes invalid product

- **WHEN** an admin deletes an affiliate product that is no longer valid
- **THEN** the product is removed or archived and no longer appears publicly

### Requirement: Admin affiliate navigation

The admin layout MUST include navigation links to affiliates list, pending queue, dashboard, reports, and settings.

#### Scenario: Admin navigates affiliate section

- **WHEN** an authenticated admin opens any `/admin/affiliates/*` page
- **THEN** the admin nav highlights the affiliate section with links to sub-pages

### Requirement: Admin-only affiliate mutations

All affiliate product mutations (create, update, delete, approve, reject, sync, import) MUST require authenticated admin session via `requireAdmin()` and middleware mutation guards.

#### Scenario: Unauthenticated mutation blocked

- **WHEN** an unauthenticated client sends `PATCH /api/affiliate-products/1`
- **THEN** the system returns 401 Unauthorized

