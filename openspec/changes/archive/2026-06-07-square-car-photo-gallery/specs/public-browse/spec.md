## MODIFIED Requirements

### Requirement: Car detail page

The system SHALL provide a public detail page for each car showing all metadata and a photo gallery ordered by `sort_order`. Each photo in the gallery MUST be displayed in a **1:1 (square)** aspect ratio container with `object-cover` so square source images fill the frame without distortion.

#### Scenario: Visitor views car detail

- **WHEN** a visitor navigates to a car's detail page
- **THEN** the system displays diecast_brand, make, model, product_series, body_type, color, release_year, acquired_year, linked collection groups, and all associated photos in a square-aspect gallery

#### Scenario: Gallery reflects square photography

- **WHEN** a car has one or more square photos
- **THEN** each gallery cell uses equal width and height (1:1) and the image fills the cell without stretched distortion

## ADDED Requirements

### Requirement: Car browse cards use square photo frames

The system SHALL display the primary photo on `CarCard` components (featured strip and search results) in a **1:1 (square)** aspect ratio container with `object-cover`.

#### Scenario: Visitor sees car in featured strip

- **WHEN** a car appears in the homepage featured section
- **THEN** its card image area is square, matching the 1:1 photography format

#### Scenario: Visitor sees car in search results

- **WHEN** a car appears in paginated browse results
- **THEN** its card image area is square, matching the 1:1 photography format
