## ADDED Requirements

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

The system SHALL generate a thumbnail variant on upload for use in card grids and featured strips.

#### Scenario: Grid displays thumbnail

- **WHEN** a car appears in the public results grid
- **THEN** the system serves a thumbnail image optimized for card display

### Requirement: Local disk adapter for Phase 1

The system SHALL ship a `LocalDiskStorageAdapter` that writes files under a configurable local directory (e.g. `storage/uploads/`).

#### Scenario: Local development storage

- **WHEN** the app runs without cloud storage environment variables
- **THEN** the system uses the local disk adapter and serves files via a controlled API route
