# affiliate-marketplace Specification

## Purpose
TBD - created by archiving change affiliate-marketplace. Update Purpose after archive.
## Requirements
### Requirement: pt-only affiliate browse page

The system SHALL provide a public affiliate product browse page at `/pt/afiliados`. The page MUST display only products with `status = approved` and `category != other`. The page MUST support text search and filters for platform and category. The page MUST NOT be available under `/en/afiliados`.

#### Scenario: Visitor browses approved products

- **WHEN** a visitor navigates to `/pt/afiliados`
- **THEN** the system displays a grid of approved on-theme affiliate products with search and filter controls

#### Scenario: English affiliate route unavailable

- **WHEN** a visitor navigates to `/en/afiliados`
- **THEN** the system redirects to `/pt/afiliados` or returns not found

#### Scenario: Off-theme products hidden

- **WHEN** a product has `category = other` and `status = approved`
- **THEN** the product does not appear on the public browse grid

### Requirement: Affiliate product detail page

The system SHALL provide a detail page at `/pt/afiliados/[id]` for approved on-theme products showing title, image, price (when set), platform badge, category, description, and an affiliate CTA.

#### Scenario: Visitor views product detail

- **WHEN** a visitor opens `/pt/afiliados/42` for an approved diecast product
- **THEN** the system displays product metadata and a CTA that routes through the click redirect endpoint

#### Scenario: Pending product not publicly viewable

- **WHEN** a visitor opens `/pt/afiliados/[id]` for a `pending` product
- **THEN** the system returns not found

### Requirement: Public link submission

The system SHALL allow unauthenticated visitors to submit affiliate URLs for review. Submissions MUST create products with `status = pending` only. Submissions MUST NOT auto-publish.

#### Scenario: Visitor submits a valid store URL

- **WHEN** a visitor submits a URL from an allowed affiliate platform host with optional name, email, and note
- **THEN** the system creates a `pending` product with fetched metadata and returns a confirmation message

#### Scenario: Rate limit exceeded

- **WHEN** a visitor exceeds the submission rate limit from the same IP
- **THEN** the system rejects the submission with an error response

### Requirement: Click-through redirect

The system SHALL log outbound affiliate clicks and redirect visitors to the affiliate URL via `GET /api/affiliate/out/[id]`.

#### Scenario: Visitor clicks affiliate CTA

- **WHEN** a visitor requests `/api/affiliate/out/42` for an approved product
- **THEN** the system records a click event and responds with a redirect to the product affiliate URL

### Requirement: Affiliate disclosure

Public affiliate pages MUST display disclosure text indicating links are affiliate links and that DraftMinis may earn commission.

#### Scenario: Disclosure on browse page

- **WHEN** a visitor loads `/pt/afiliados`
- **THEN** the page displays affiliate disclosure copy in Portuguese

### Requirement: Supported affiliate platforms

The system SHALL support affiliate products from six platforms: Amazon Brasil, Americanas, Magazine Luiza, Mercado Livre, AliExpress, and TikTok Shop. Platform MUST be detected from submitted or admin-entered URLs.

#### Scenario: Platform detected from Amazon URL

- **WHEN** an admin or visitor submits an `amazon.com.br` product URL
- **THEN** the system assigns platform `amazon_br`

#### Scenario: Platform detected from TikTok Shop URL

- **WHEN** an admin or visitor submits a TikTok Shop product URL
- **THEN** the system assigns platform `tiktok_shop`

