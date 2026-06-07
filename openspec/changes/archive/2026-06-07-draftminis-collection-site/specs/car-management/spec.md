## ADDED Requirements

### Requirement: Car records use canonical vocabulary

The system SHALL store each car with at minimum: `diecast_brand` (toy manufacturer, e.g. Hot Wheels), `make` (real vehicle manufacturer), and `model` (real vehicle model). The system SHALL also support optional fields: `body_type`, `release_year`, `acquired_year`, `scale`, `casting_name`, `product_series`, and `notes`.

`product_series` is the diecast product line or sub-series for an individual car (e.g. J-Imports, Nightspeed, EV)—distinct from collection groups (packs/bundles/theme sets).

#### Scenario: Admin creates a car with required fields

- **WHEN** an authenticated admin submits a new car with diecast_brand, make, and model
- **THEN** the system persists the car and returns its identifier

#### Scenario: Admin creates a car with full metadata

- **WHEN** an authenticated admin submits a car including body_type, release_year, and acquired_year
- **THEN** the system persists all provided fields and exposes them on the public detail page

#### Scenario: Admin sets product series on a standalone car

- **WHEN** an authenticated admin submits a car with `product_series` set to "Nightspeed"
- **THEN** the system persists the series and exposes it on the public car detail page and car filter UI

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
