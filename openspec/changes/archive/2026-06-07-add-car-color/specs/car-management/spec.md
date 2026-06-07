## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Color input is normalized on save

The system SHALL trim leading and trailing whitespace from `color` before persisting. Empty strings MUST be stored as null.

#### Scenario: Admin saves color with extra spaces

- **WHEN** an authenticated admin submits `color` as "  Spectraflame blue  "
- **THEN** the system stores `Spectraflame blue` without surrounding whitespace
