# set-management Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
### Requirement: Collection groups represent packs, bundles, and theme sets

The system SHALL support **collection groups**—first-class records representing diecast groupings sold as a pack, multi-car bundle, or themed set (cars sold separately but sharing a theme). Each group MUST have a `name`, `group_type` (`pack`, `bundle`, or `theme_set`), and `diecast_brand`. Optional fields: `release_year`, `notes`.

#### Scenario: Admin creates a 5-pack

- **WHEN** an authenticated admin creates a group with name "2024 J-Imports 5-Pack", group_type `pack`, and diecast_brand "Hot Wheels"
- **THEN** the system persists the group and returns its identifier

#### Scenario: Admin creates a theme set for separately sold cars

- **WHEN** an authenticated admin creates a group with group_type `theme_set` for cars that share a theme but are sold individually
- **THEN** the system persists the group without requiring the cars to have been sold together

### Requirement: Groups link to one or more cars

The system SHALL support a many-to-many relationship between collection groups and cars. A car MAY belong to zero, one, or multiple groups. A group MUST contain at least one car when marked complete for public display (admin may save drafts with zero cars).

#### Scenario: Admin assigns cars to a pack

- **WHEN** an authenticated admin links five cars to a pack group
- **THEN** the system persists five junction records and the public group detail page lists all five cars

#### Scenario: Car appears in multiple groups

- **WHEN** a car belongs to both a `theme_set` and a `pack`
- **THEN** the car detail page lists both groups and each group detail page includes that car

### Requirement: Admin can CRUD collection groups

The system SHALL allow authenticated admins to create, read, update, and delete collection groups and to add or remove car memberships.

#### Scenario: Admin updates group metadata

- **WHEN** an authenticated admin changes a group's name or group_type
- **THEN** the system saves the changes and public reads reflect the update

#### Scenario: Admin deletes a group

- **WHEN** an authenticated admin deletes a collection group
- **THEN** the system removes the group and junction records but does NOT delete the member cars

### Requirement: Groups may have photos

The system SHALL allow optional photos on collection groups (e.g. packaging shot) using the same StorageAdapter as car photos.

#### Scenario: Admin uploads pack packaging photo

- **WHEN** an authenticated admin uploads an image for a collection group
- **THEN** the system stores the image and displays it on the public group detail page

