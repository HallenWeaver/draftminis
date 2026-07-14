# affiliate-issue-reports Specification

## Purpose
TBD - created by archiving change affiliate-issue-reports. Update Purpose after archive.
## Requirements
### Requirement: Visitor can report an affiliate product issue

The system SHALL allow unauthenticated visitors to report issues with an approved public affiliate product. Reports MUST NOT change product `status`. Submissions MUST include a reason enum and MAY include an optional note.

#### Scenario: Visitor reports a broken link from the card

- **WHEN** a visitor opens Report on a public affiliate card, selects reason `broken_link`, and submits
- **THEN** the system creates an `affiliate_product_reports` row with `status = open` linked to that product
- **AND** the product remains approved and visible on `/pt/afiliados`

#### Scenario: Report requires a supported reason

- **WHEN** a visitor submits a report without a valid reason
- **THEN** the system rejects the request with a 400 error

#### Scenario: Non-public products cannot be reported

- **WHEN** a visitor reports a product that is missing, pending, rejected, archived, or category `other`
- **THEN** the system responds with 404

### Requirement: Abuse controls on public reports

Public report submissions MUST apply IP-based rate limiting (~5 per hour) and a honeypot field. Filled honeypot MUST appear successful without creating a report.

#### Scenario: Rate limit exceeded

- **WHEN** a client exceeds the report rate limit
- **THEN** the system returns 429

### Requirement: Admin issue queue

Authenticated admins MUST be able to list open issue reports at `/admin/affiliates/issues` and mark them `resolved` or `dismissed` without automatically modifying the product.

#### Scenario: Admin resolves a report

- **WHEN** an admin marks an open report as resolved
- **THEN** the report status becomes `resolved` and `resolved_at` is set
- **AND** the linked product status is unchanged

#### Scenario: Admin opens product from an issue

- **WHEN** an admin views an issue
- **THEN** they can navigate to the product edit page to archive or fix the link manually

