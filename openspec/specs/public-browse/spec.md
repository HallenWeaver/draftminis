# public-browse Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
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

### Requirement: Paginated results only

The system SHALL paginate catalog results with a fixed page size (default 24). The system MUST NOT load the entire collection in a single response.

#### Scenario: Large result set paginated

- **WHEN** a filter matches 200 cars and the visitor requests page 1
- **THEN** the system returns at most 24 cars and pagination metadata for remaining pages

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

### Requirement: Year filters are labeled distinctly

The filter UI MUST expose separate controls for release year and acquired year with distinct locale-appropriate labels (e.g. pt: "Ano de lançamento" / "Na coleção desde"; en: "Release year" / "In collection since").

#### Scenario: Visitor filters by release year

- **WHEN** a visitor sets a release year filter
- **THEN** the system filters on `release_year` only, not `acquired_year`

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

### Requirement: Car browse cards use square photo frames

The system SHALL display the primary photo on `CarCard` components (featured strip and search results) in a **1:1 (square)** aspect ratio container with `object-cover`. Cards MUST include hover elevation/border accent, diecast brand badge, and a styled placeholder when no photo exists.

#### Scenario: Visitor sees car in featured strip

- **WHEN** a car appears in the homepage featured section
- **THEN** its card image area is square with polished hover styling and brand badge

#### Scenario: Visitor sees car in search results

- **WHEN** a car appears in paginated browse results
- **THEN** its card image area is square with polished hover styling matching featured cards

#### Scenario: Car without photo

- **WHEN** a car has no uploaded photo
- **THEN** the card shows a styled placeholder instead of unstyled "No photo" text alone

### Requirement: Homepage hero section

The public homepage MUST display a hero area above the featured strip with the DraftMinis site name and configured tagline, establishing visual hierarchy before browse controls.

#### Scenario: Visitor lands on homepage

- **WHEN** a visitor loads the homepage
- **THEN** they see a hero section with site name and tagline before the featured cars section

### Requirement: Featured strip uses responsive polished layout

The featured cars section MUST use a responsive layout: horizontal scroll with snap on small screens and a grid on larger screens. The shuffle control MUST remain accessible and visually integrated (not a raw text link alone).

#### Scenario: Mobile featured browse

- **WHEN** a visitor views featured cars on a narrow viewport
- **THEN** cars are browsable via horizontal scroll without breaking layout

### Requirement: Filter panel uses card container and active filter chips

The browse filter form MUST be wrapped in a styled card container using UI primitives. After search submission, active filters MUST appear as removable chips with a "Clear all" action when at least one filter is set.

#### Scenario: Visitor applies multiple filters

- **WHEN** a visitor searches with diecast brand and color filters
- **THEN** both filters appear as chips above results and can be cleared individually or all at once

### Requirement: Empty and no-results states are visually distinct

The homepage MUST show distinct empty states: (1) before any search—prompt to use filters; (2) after search with zero matches—no-results message. Both MUST use styled empty-state presentation (not plain text alone).

#### Scenario: No matching cars

- **WHEN** a visitor searches and zero cars match
- **THEN** a clear no-results empty state is shown instead of a blank grid

### Requirement: Car detail page uses gallery-metadata layout

The public car detail page MUST use a responsive two-column layout on large screens: photo gallery prominently on one side and metadata grouped in a styled card on the other. Metadata MUST remain readable on mobile in a single-column stack.

#### Scenario: Desktop car detail

- **WHEN** a visitor views a car detail page on a large screen
- **THEN** photos and metadata are presented side-by-side with clear visual hierarchy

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

### Requirement: Detail page photo lightbox

The public car detail page and collection group detail page MUST allow visitors to open gallery photos in a full-screen lightbox overlay. The lightbox MUST support closing (dismiss control and Escape key), navigating between photos when multiple exist, and usable interaction on mobile (tap targets, no horizontal page scroll while open).

#### Scenario: Visitor opens photo lightbox on car detail

- **WHEN** a visitor taps or clicks a photo in the car detail gallery
- **THEN** the system displays the photo enlarged in an overlay with a visible close control

#### Scenario: Visitor navigates multiple photos

- **WHEN** a car has multiple photos and the lightbox is open
- **THEN** the visitor can move to the previous or next photo without leaving the detail page

#### Scenario: Visitor closes lightbox

- **WHEN** a visitor activates close or presses Escape while the lightbox is open
- **THEN** the overlay closes and the detail page remains at the same scroll position

### Requirement: Public collection stats in footer

The public site MUST display lightweight collection statistics in the footer: total car count and count of distinct diecast brands in the collection.

#### Scenario: Visitor views footer on any public page

- **WHEN** a visitor scrolls to the site footer
- **THEN** the footer displays the current total number of cars and diecast brands in the collection

### Requirement: Public browse UI strings are localized

All visitor-facing chrome on public browse pages (homepage hero, featured section, search form, filter labels, empty states, pagination, detail page labels, footer stats labels) MUST render in the active locale (`pt` or `en`) via the i18n message catalog.

#### Scenario: Portuguese search form

- **WHEN** a visitor loads `/pt` and views the search form
- **THEN** button and field labels appear in Portuguese

#### Scenario: English no-results state

- **WHEN** a visitor searches on `/en` and zero cars match
- **THEN** the no-results message appears in English

