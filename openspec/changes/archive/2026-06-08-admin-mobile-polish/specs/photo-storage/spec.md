## ADDED Requirements

### Requirement: Admin can re-process photo orientation

The system SHALL allow an authenticated admin to re-apply EXIF-based orientation to an **existing** stored photo (main image and thumbnail) without changing `storage_key` values or photo metadata IDs.

#### Scenario: Admin re-processes rotated legacy photo

- **WHEN** an authenticated admin triggers re-process on a car or group photo uploaded before orientation fix
- **THEN** the system re-reads the stored file, applies EXIF auto-orientation, overwrites the main and thumbnail files in place, and the public/admin views show the corrected orientation

#### Scenario: Unauthenticated re-process rejected

- **WHEN** a request to re-process a photo is made without admin authentication
- **THEN** the system responds with 401 Unauthorized

## MODIFIED Requirements

### Requirement: Thumbnail generation

The system SHALL generate a thumbnail variant on upload for use in card grids and featured strips. For car and group photo uploads, thumbnails MUST be **400×400 pixels** with square aspect ratio using center crop (`fit: cover`) so grid display matches 1:1 presentation. Re-processing an existing photo MUST regenerate the thumbnail from the re-oriented main image using the same rules.

#### Scenario: Grid displays thumbnail

- **WHEN** a car appears in the public results grid
- **THEN** the system serves a square thumbnail suitable for a 1:1 image container

#### Scenario: New car photo upload generates square thumbnail

- **WHEN** an authenticated admin uploads a square car photo
- **THEN** the system generates a 400×400 square thumbnail without letterboxing in square UI frames

#### Scenario: Re-process regenerates thumbnail

- **WHEN** an authenticated admin re-processes an existing photo
- **THEN** the system regenerates the thumbnail from the corrected main image
