## ADDED Requirements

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

## MODIFIED Requirements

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
