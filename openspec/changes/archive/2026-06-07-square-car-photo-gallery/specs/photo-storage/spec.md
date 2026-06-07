## MODIFIED Requirements

### Requirement: Thumbnail generation

The system SHALL generate a thumbnail variant on upload for use in card grids and featured strips. For car and group photo uploads, thumbnails MUST be **400×400 pixels** with square aspect ratio using center crop (`fit: cover`) so grid display matches 1:1 presentation.

#### Scenario: Grid displays thumbnail

- **WHEN** a car appears in the public results grid
- **THEN** the system serves a square thumbnail suitable for a 1:1 image container

#### Scenario: New car photo upload generates square thumbnail

- **WHEN** an authenticated admin uploads a square car photo
- **THEN** the system generates a 400×400 square thumbnail without letterboxing in square UI frames
