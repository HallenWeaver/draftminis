## ADDED Requirements

### Requirement: Featured random cars with cookie stability

The system SHALL expose `GET /api/featured` returning 10 randomly selected cars. On first visit, the system MUST set a `featured_car_ids` cookie with a 7-day expiry. On subsequent visits with a valid cookie, the system MUST return cars matching those IDs (excluding deleted entries).

#### Scenario: First visit receives new featured set

- **WHEN** a visitor requests featured cars without an existing cookie
- **THEN** the system selects 10 random cars, sets the cookie, and returns them

#### Scenario: Return visit uses cookie

- **WHEN** a visitor requests featured cars with a valid `featured_car_ids` cookie
- **THEN** the system returns the same cars (minus any that were deleted)

#### Scenario: Visitor shuffles featured cars

- **WHEN** a visitor requests featured cars with `refresh=1` or activates a shuffle control
- **THEN** the system selects 10 new random cars, replaces the cookie, and returns them

### Requirement: Filtered search with AND composition

The system SHALL support public `GET /api/cars` with optional filters: `diecast_brand`, `make`, `model`, `body_type`, `release_year`, `acquired_year`, and `product_series`. Multiple filters MUST combine with AND logic.

#### Scenario: Single filter applied

- **WHEN** a visitor requests cars with `diecast_brand=Hot Wheels`
- **THEN** the system returns only cars matching that diecast brand

#### Scenario: Multiple filters applied

- **WHEN** a visitor requests cars with `make=Toyota` and `body_type=Coupe`
- **THEN** the system returns only cars matching both conditions

#### Scenario: Visitor filters by product series

- **WHEN** a visitor requests cars with `product_series=J-Imports`
- **THEN** the system returns only cars whose product_series matches, including standalone cars not in any collection group

### Requirement: Visitors can browse and search collection groups

The system SHALL support public `GET /api/groups` with optional filters: `group_type` (`pack`, `bundle`, `theme_set`), `diecast_brand`, `name` (partial match), and `release_year`. Results MUST be paginated. The system SHALL provide `GET /api/groups/[id]` showing group metadata, optional photos, and member cars.

#### Scenario: Visitor searches for packs

- **WHEN** a visitor requests groups with `group_type=pack`
- **THEN** the system returns only pack-type collection groups, paginated

#### Scenario: Visitor views group detail

- **WHEN** a visitor navigates to a collection group detail page
- **THEN** the system displays the group name, type, diecast_brand, release_year, photos, and a list of member cars with links to car detail pages

### Requirement: Browse mode separates cars and groups

The public UI MUST allow visitors to choose between browsing **cars** and browsing **collection groups** (packs, bundles, theme sets). Each mode has its own filter bar and paginated results.

#### Scenario: Visitor switches to group browse

- **WHEN** a visitor selects "Packs & Sets" (or equivalent) browse mode and applies a filter
- **THEN** the system displays paginated collection group results, not individual cars

### Requirement: Results require interaction before display

The public homepage MUST NOT show paginated catalog results until the visitor applies at least one filter or explicit search action.

#### Scenario: Initial page load

- **WHEN** a visitor loads the homepage without applying filters
- **THEN** the system displays the featured strip and filter UI but no catalog results grid

#### Scenario: After filters applied

- **WHEN** a visitor applies one or more filters and submits
- **THEN** the system displays a paginated grid of matching cars

### Requirement: Paginated results only

The system SHALL paginate catalog results with a fixed page size (default 24). The system MUST NOT load the entire collection in a single response.

#### Scenario: Large result set paginated

- **WHEN** a filter matches 200 cars and the visitor requests page 1
- **THEN** the system returns at most 24 cars and pagination metadata for remaining pages

### Requirement: Car detail page

The system SHALL provide a public detail page for each car showing all metadata and a photo gallery ordered by `sort_order`.

#### Scenario: Visitor views car detail

- **WHEN** a visitor navigates to a car's detail page
- **THEN** the system displays diecast_brand, make, model, product_series, body_type, release_year, acquired_year, linked collection groups, and all associated photos

### Requirement: Year filters are labeled distinctly

The filter UI MUST expose separate controls for release year and acquired year with distinct labels (e.g. "Release year" and "In collection since").

#### Scenario: Visitor filters by release year

- **WHEN** a visitor sets a release year filter
- **THEN** the system filters on `release_year` only, not `acquired_year`
