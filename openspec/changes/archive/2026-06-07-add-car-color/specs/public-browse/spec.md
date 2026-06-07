## MODIFIED Requirements

### Requirement: Filtered search with AND composition

The system SHALL support public `GET /api/cars` with optional filters: `diecast_brand`, `make`, `model`, `body_type`, `color`, `release_year`, `acquired_year`, and `product_series`. Multiple filters MUST combine with AND logic.

#### Scenario: Single filter applied

- **WHEN** a visitor requests cars with `diecast_brand=Hot Wheels`
- **THEN** the system returns only cars matching that diecast brand

#### Scenario: Multiple filters applied

- **WHEN** a visitor requests cars with `make=Toyota` and `body_type=Coupe`
- **THEN** the system returns only cars matching both conditions

#### Scenario: Visitor filters by product series

- **WHEN** a visitor requests cars with `product_series=J-Imports`
- **THEN** the system returns only cars whose product_series matches, including standalone cars not in any collection group

#### Scenario: Visitor filters by color

- **WHEN** a visitor requests cars with `color=Red`
- **THEN** the system returns only cars whose color matches exactly

### Requirement: Car detail page

The system SHALL provide a public detail page for each car showing all metadata and a photo gallery ordered by `sort_order`.

#### Scenario: Visitor views car detail

- **WHEN** a visitor navigates to a car's detail page
- **THEN** the system displays diecast_brand, make, model, product_series, body_type, color, release_year, acquired_year, linked collection groups, and all associated photos

## ADDED Requirements

### Requirement: Facets API exposes distinct car colors

The system SHALL include a list of distinct non-null `color` values in `GET /api/facets` (cars mode) for populating the public color filter dropdown.

#### Scenario: Visitor opens color filter dropdown

- **WHEN** a visitor loads the homepage car browse filters
- **THEN** the color dropdown lists each distinct color value present in the collection

### Requirement: Color filter is labeled on the public UI

The public car filter bar MUST include a control labeled **Color** for the color dimension.

#### Scenario: Visitor sees color filter

- **WHEN** a visitor views the car browse filter bar
- **THEN** a filter labeled "Color" is available alongside other car dimensions
