# car-management Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
### Requirement: Car records use canonical vocabulary

The system SHALL store each car with at minimum: `diecast_brand` (toy manufacturer, e.g. Hot Wheels), `make` (real vehicle manufacturer), and `model` (real vehicle model). The system SHALL also support optional fields: `body_type`, `color`, `release_year`, `acquired_year`, `scale`, `casting_name`, `product_series`, and `notes`.

`product_series` is the diecast product line or sub-series for an individual car (e.g. J-Imports, Nightspeed, EV)—distinct from collection groups (packs/bundles/theme sets).

`color` is the primary paint or finish color of the diecast (e.g. Red, Blue, ZAMAC, Spectraflame green).

#### Scenario: Admin creates a car with required fields

- **WHEN** an authenticated admin submits a new car with diecast_brand, make, and model
- **THEN** the system persists the car and returns its identifier

#### Scenario: Admin creates a car with full metadata

- **WHEN** an authenticated admin submits a car including body_type, color, release_year, and acquired_year
- **THEN** the system persists all provided fields and exposes them on the public detail page

#### Scenario: Admin sets product series on a standalone car

- **WHEN** an authenticated admin submits a car with `product_series` set to "Nightspeed"
- **THEN** the system persists the series and exposes it on the public car detail page and car filter UI

#### Scenario: Admin sets color on a car

- **WHEN** an authenticated admin submits a car with `color` set to "Red"
- **THEN** the system persists the color and exposes it on the public car detail page and car filter UI

### Requirement: Admin can update and delete cars

The system SHALL allow authenticated admins to update any car field and to delete cars. Deleting a car MUST delete associated photo metadata and storage files.

#### Scenario: Admin updates a car

- **WHEN** an authenticated admin patches a car's make and model
- **THEN** the system saves the changes and subsequent public reads reflect the update

#### Scenario: Admin deletes a car

- **WHEN** an authenticated admin deletes a car that has photos
- **THEN** the system removes the car record, photo records, and associated stored image files

### Requirement: Admin can list and manage cars in admin UI

The system SHALL provide an admin interface listing all cars with actions to add, edit, and delete.

#### Scenario: Admin views car list

- **WHEN** an authenticated admin navigates to the admin dashboard
- **THEN** the system displays a paginated or scrollable list of all cars in the collection

### Requirement: Color input is normalized on save

The system SHALL trim leading and trailing whitespace from `color` before persisting. Empty strings MUST be stored as null.

#### Scenario: Admin saves color with extra spaces

- **WHEN** an authenticated admin submits `color` as "  Spectraflame blue  "
- **THEN** the system stores `Spectraflame blue` without surrounding whitespace

### Requirement: Admin UI uses shared design system

The admin interface MUST use the same UI primitives (`Button`, `Input`, `Select`, `Card`) and typography as the public site. Dashboard stat blocks, tables, and forms MUST present consistent spacing, borders, and focus states.

#### Scenario: Admin dashboard appearance

- **WHEN** an authenticated admin views the dashboard
- **THEN** stat cards and navigation use the upgraded visual system matching public pages

#### Scenario: Admin login page

- **WHEN** an unauthenticated user visits the login page
- **THEN** the sign-in flow is presented in a centered card layout using branded styling

### Requirement: Admin tables are visually structured

Car and group list tables MUST use a rounded container, clear header row styling, and row hover states for readability.

#### Scenario: Admin views car list

- **WHEN** an authenticated admin opens the cars list
- **THEN** the table is enclosed in a styled container with improved header and row hover affordances

