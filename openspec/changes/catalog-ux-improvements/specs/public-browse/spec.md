## ADDED Requirements

### Requirement: Search without filters browses full catalog

The system SHALL support browsing the full paginated car catalog and full paginated group catalog when the visitor submits the search form with no filter fields set. The public UI MUST use the existing **Search** control as the sole entry point (no separate Browse all control). The API MUST return paginated results from `GET /api/cars` and `GET /api/groups` when no filter query parameters are supplied.

#### Scenario: Visitor searches with empty filters in car mode

- **WHEN** a visitor submits Search in car mode with all filter fields empty
- **THEN** the system displays page 1 of all cars, paginated (default page size 24), ordered by default sort

#### Scenario: Visitor searches with empty filters in group mode

- **WHEN** a visitor submits Search in packs & sets mode with all filter fields empty
- **THEN** the system displays page 1 of all collection groups, paginated

#### Scenario: Search with filters narrows results

- **WHEN** a visitor sets one or more filters and submits Search
- **THEN** the system applies filters as today (AND logic) and displays matching paginated results

## MODIFIED Requirements

### Requirement: Results require interaction before display

The public homepage MUST NOT show the paginated catalog results grid on initial load. The homepage MAY display Featured without visitor interaction. The catalog results grid MUST appear only after the visitor submits the search form (with or without filters).

#### Scenario: Initial page load

- **WHEN** a visitor loads the homepage without submitting search
- **THEN** the system displays Featured and filter UI, but not the paginated catalog results grid

#### Scenario: After search with no filters

- **WHEN** a visitor submits Search with no filters in the current browse mode
- **THEN** the system displays a paginated grid of all cars or all groups (matching mode)

#### Scenario: After search with filters

- **WHEN** a visitor applies one or more filters and submits Search
- **THEN** the system displays a paginated grid of matching cars or groups
