# photo-storage Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
### Requirement: Photos stored via StorageAdapter

The system SHALL store image binaries through a `StorageAdapter` interface. The database MUST store only opaque `storage_key` references, not embedded file data.

#### Scenario: Admin uploads a car photo

- **WHEN** an authenticated admin uploads a valid image for a car
- **THEN** the system saves the file via the adapter, creates a photo record linked to the car with `storage_key` and `sort_order`, and returns a displayable URL

#### Scenario: Admin uploads a collection group photo

- **WHEN** an authenticated admin uploads a valid image for a collection group (e.g. pack packaging)
- **THEN** the system saves the file via the adapter, creates a photo record linked to the group, and returns a displayable URL

#### Scenario: Photo display on public page

- **WHEN** a visitor views a car detail page
- **THEN** the system resolves each photo's `storage_key` to a URL via the active adapter

### Requirement: Upload validation

The system MUST validate uploads as images (MIME type and magic bytes), enforce a maximum file size, and assign UUID-based filenames. The system MUST NOT use user-supplied filenames for storage paths.

#### Scenario: Rejected non-image upload

- **WHEN** an authenticated admin uploads a file that is not a valid image
- **THEN** the system rejects the upload with an error and does not create a photo record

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

### Requirement: Local disk adapter for Phase 1

The system SHALL ship a `LocalDiskStorageAdapter` that writes files under a configurable local directory (e.g. `storage/uploads/`).

#### Scenario: Local development storage

- **WHEN** the app runs without cloud storage environment variables
- **THEN** the system uses the local disk adapter and serves files via a controlled API route

### Requirement: Admin can re-process photo orientation

The system SHALL allow an authenticated admin to re-apply EXIF-based orientation to an **existing** stored photo (main image and thumbnail) without changing `storage_key` values or photo metadata IDs.

#### Scenario: Admin re-processes rotated legacy photo

- **WHEN** an authenticated admin triggers re-process on a car or group photo uploaded before orientation fix
- **THEN** the system re-reads the stored file, applies EXIF auto-orientation, overwrites the main and thumbnail files in place, and the public/admin views show the corrected orientation

#### Scenario: Unauthenticated re-process rejected

- **WHEN** a request to re-process a photo is made without admin authentication
- **THEN** the system responds with 401 Unauthorized

