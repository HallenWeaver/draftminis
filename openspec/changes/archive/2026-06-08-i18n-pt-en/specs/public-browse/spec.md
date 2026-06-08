## MODIFIED Requirements

### Requirement: Filtered search with AND composition

The system SHALL support public `GET /api/cars` with optional filters: `diecast_brand`, `make`, `model`, `body_type`, `color_key`, `color_finish`, `release_year`, `acquired_year`, and `product_series`. Multiple filters MUST combine with AND logic.

#### Scenario: Single filter applied

- **WHEN** a visitor requests cars with `diecast_brand=Hot Wheels`
- **THEN** the system returns only cars matching that diecast brand

#### Scenario: Multiple filters applied

- **WHEN** a visitor requests cars with `make=Toyota` and `body_type=Coupe`
- **THEN** the system returns only cars matching both conditions

#### Scenario: Visitor filters by product series

- **WHEN** a visitor requests cars with `product_series=J-Imports`
- **THEN** the system returns only cars whose product_series matches, including standalone cars not in any collection group

#### Scenario: Visitor filters by color key

- **WHEN** a visitor requests cars with `color_key=red`
- **THEN** the system returns only cars whose primary `color_key` is `red` (secondary color is not matched)

#### Scenario: Visitor filters by color key and finish

- **WHEN** a visitor requests cars with `color_key=red` and `color_finish=metallic`
- **THEN** the system returns only cars matching both `color_key` and `color_finish`

#### Scenario: Visitor filters by finish only

- **WHEN** a visitor requests cars with `color_finish=matte` and no `color_key`
- **THEN** the system returns all cars whose `color_finish` is `matte`

### Requirement: Car detail page

The system SHALL provide a public detail page for each car under locale-prefixed routes showing all metadata and a photo gallery ordered by `sort_order`. Each photo in the gallery MUST be displayed in a **1:1 (square)** aspect ratio container with `object-cover` so square source images fill the frame without distortion. Gallery photos MUST be openable in a full-screen lightbox.

#### Scenario: Visitor views car detail

- **WHEN** a visitor navigates to a car's detail page under `/pt` or `/en`
- **THEN** the system displays diecast_brand, make, model, product_series, body_type (translated label), composed color (when `color_key` set), paint name row (when `color_name` set), release_year, acquired_year, linked collection groups, and all associated photos in a square-aspect gallery

#### Scenario: Gallery reflects square photography

- **WHEN** a car has one or more square photos
- **THEN** each gallery cell uses equal width and height (1:1) and the image fills the cell without stretched distortion

#### Scenario: Visitor enlarges a gallery photo

- **WHEN** a visitor activates a photo in the car detail gallery
- **THEN** the system opens the photo in a lightbox overlay

### Requirement: Facets API exposes distinct car colors

The system SHALL include lists of distinct `color_key` and `color_finish` values present in the collection in `GET /api/facets` (cars mode) for populating the public color and finish filter dropdowns. The API MUST return canonical keys, not translated labels.

#### Scenario: Visitor opens color filter dropdown

- **WHEN** a visitor loads the homepage car browse filters
- **THEN** the color dropdown lists each distinct `color_key` present in the collection, rendered with locale-appropriate labels in the UI

#### Scenario: Visitor opens finish filter dropdown

- **WHEN** at least one car has a non-null `color_finish`
- **THEN** the facets response includes distinct finish keys and the UI offers a finish filter

### Requirement: Color filter is labeled on the public UI

The public car filter bar MUST include controls for base color and finish with locale-appropriate labels (e.g. pt: "Cor" / en: "Color"; finish labeled distinctly per locale).

#### Scenario: Visitor sees color filter in Portuguese

- **WHEN** a visitor views the car browse filter bar on `/pt`
- **THEN** a filter labeled for color (Portuguese) is available alongside other car dimensions

### Requirement: Year filters are labeled distinctly

The filter UI MUST expose separate controls for release year and acquired year with distinct locale-appropriate labels (e.g. pt: "Ano de lançamento" / "Na coleção desde"; en: "Release year" / "In collection since").

#### Scenario: Visitor filters by release year

- **WHEN** a visitor sets a release year filter
- **THEN** the system filters on `release_year` only, not `acquired_year`

## ADDED Requirements

### Requirement: Public browse UI strings are localized

All visitor-facing chrome on public browse pages (homepage hero, featured section, search form, filter labels, empty states, pagination, detail page labels, footer stats labels) MUST render in the active locale (`pt` or `en`) via the i18n message catalog.

#### Scenario: Portuguese search form

- **WHEN** a visitor loads `/pt` and views the search form
- **THEN** button and field labels appear in Portuguese

#### Scenario: English no-results state

- **WHEN** a visitor searches on `/en` and zero cars match
- **THEN** the no-results message appears in English
