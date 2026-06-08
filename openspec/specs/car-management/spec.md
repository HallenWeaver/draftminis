# car-management Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.

## Requirements
### Requirement: Car records use canonical vocabulary

The system SHALL store each car with at minimum: `diecast_brand` (toy manufacturer, e.g. Hot Wheels), `make` (real vehicle manufacturer), and `model` (real vehicle model). The system SHALL also support optional fields: `body_type`, `color_key`, `color_finish`, `color_name`, `release_year`, `acquired_year`, `scale`, `casting_name`, `product_series`, and `notes`.

`product_series` is the diecast product line or sub-series for an individual car (e.g. J-Imports, Nightspeed, EV)—distinct from collection groups (packs/bundles/theme sets).

`color_key` references a curated entry in the `car_colors` lookup table (e.g. `red`, `silver`, `zamac`, `beige`). `color_finish` is an optional finish key: `metallic`, `matte`, `metalflake`, `chrome`, `spectraflame`, or `clear` (transparent/translucent body). Null finish means standard gloss. `color_name` is an optional OEM or branded paint name (e.g. "Championship White", "Rosso Corsa") shown on the public detail page only—not used in search or facets.

#### Scenario: Admin creates a car with required fields

- **WHEN** an authenticated admin submits a new car with diecast_brand, make, and model
- **THEN** the system persists the car and returns its identifier

#### Scenario: Admin creates a car with full metadata

- **WHEN** an authenticated admin submits a car including body_type, color_key, color_finish, release_year, and acquired_year
- **THEN** the system persists all provided fields and exposes them on the public detail page

#### Scenario: Admin sets product series on a standalone car

- **WHEN** an authenticated admin submits a car with `product_series` set to "Nightspeed"
- **THEN** the system persists the series and exposes it on the public car detail page and car filter UI

#### Scenario: Admin sets curated color on a car

- **WHEN** an authenticated admin submits a car with `color_key` set to `red` and `color_finish` set to `metallic`
- **THEN** the system persists both fields and exposes the composed color on the public car detail page and color filters

#### Scenario: Admin sets paint name on a car

- **WHEN** an authenticated admin submits a car with `color_key` set to `white` and `color_name` set to "Championship White"
- **THEN** the system persists both fields and displays the paint name on the public detail page only (not in facets or search)

### Requirement: Admin can update and delete cars

The system SHALL allow authenticated admins to update any car field and to delete cars. Deleting a car MUST delete associated photo metadata and storage files.

#### Scenario: Admin updates a car

- **WHEN** an authenticated admin patches a car's make and model
- **THEN** the system saves the changes and subsequent public reads reflect the update

#### Scenario: Admin deletes a car

- **WHEN** an authenticated admin deletes a car that has photos
- **THEN** the system removes the car record, photo records, and associated stored image files

### Requirement: Admin can list and manage cars in admin UI

The system SHALL provide an admin interface listing all cars with actions to add, edit, delete, and view the public detail page. The list MUST support search (text query across brand, make, model).

#### Scenario: Admin views car list

- **WHEN** an authenticated admin navigates to the admin cars page
- **THEN** the system displays a searchable, paginated list of cars with edit and public view actions

#### Scenario: Admin searches car list

- **WHEN** an authenticated admin enters a search query on the cars list
- **THEN** the system filters cars matching the query

### Requirement: Admin UI uses shared design system

The admin interface MUST use the same UI primitives (`Button`, `Input`, `Select`, `Card`) and typography as the public site. Dashboard stat blocks, tables, and forms MUST present consistent spacing, borders, and focus states. Photo upload controls MUST use touch-friendly sizing on small viewports.

#### Scenario: Admin dashboard appearance

- **WHEN** an authenticated admin views the dashboard
- **THEN** stat cards, gap sections, and navigation use the upgraded visual system matching public pages

#### Scenario: Admin login page

- **WHEN** an unauthenticated user visits the login page
- **THEN** the sign-in flow is presented in a centered card layout using branded styling

#### Scenario: Photo upload on mobile

- **WHEN** an authenticated admin uploads a photo on a narrow viewport
- **THEN** the upload control is full-width with adequate tap height

### Requirement: Admin tables are visually structured

Car and group list tables MUST use a rounded container, clear header row styling, and row hover states for readability.

#### Scenario: Admin views car list

- **WHEN** an authenticated admin opens the cars list
- **THEN** the table is enclosed in a styled container with improved header and row hover affordances

### Requirement: Admin dashboard shows actionable collection gaps

The admin dashboard MUST display **Recently updated** cars (sorted by `updated_at` descending, capped) and **Missing photos** cars (cars with no associated photo records, capped). Each entry MUST link to the admin edit page for that car.

#### Scenario: Admin views dashboard after adding cars

- **WHEN** an authenticated admin opens the admin dashboard
- **THEN** the system shows recently updated cars and cars missing photos with edit links

#### Scenario: Car with no photos appears in missing list

- **WHEN** a car exists with zero uploaded photos
- **THEN** the car appears in the missing photos section until at least one photo is uploaded

### Requirement: Mobile-friendly admin navigation and forms

The admin UI MUST provide touch-friendly navigation and form actions on small viewports: adequate tap target size for nav links and primary actions, and a **sticky save** affordance on car and group create/edit forms so Save remains reachable while scrolling long forms.

#### Scenario: Admin edits car on mobile

- **WHEN** an authenticated admin scrolls a long car edit form on a narrow viewport
- **THEN** the Save action remains accessible without scrolling back to the top

#### Scenario: Admin uses navigation on mobile

- **WHEN** an authenticated admin views admin pages on a narrow viewport
- **THEN** navigation links are usable with touch-sized targets without requiring precise desktop-style clicks

### Requirement: Admin can open public car page from admin

The admin car list and car edit UI MUST provide a link to the public car detail page (`/pt/cars/[id]` by default, or the current default locale path) opening in a new tab.

#### Scenario: Admin verifies public view

- **WHEN** an authenticated admin activates "View on site" for a car
- **THEN** the public car detail page opens in a new browser tab under the default locale prefix

### Requirement: Curated car color vocabulary

The system SHALL maintain a `car_colors` lookup table seeded with exactly these keys: `black`, `gray`, `white`, `red`, `orange`, `yellow`, `gold`, `green`, `teal`, `blue`, `purple`, `pink`, `brown`, `beige`, `silver`, `zamac`, `ivory`, `multicolor`. The API MUST reject `color_key` and `color_key_secondary` values not in this vocabulary on car create/update. `color_key_secondary` MUST NOT be set when `color_key` is `multicolor`.

The system SHALL store an optional `color_key_secondary` for two-tone and livery cars. The admin chooses which hue is primary for filtering; secondary is display-only.

The system SHALL accept `color_finish` values from the curated finish set: `metallic`, `matte`, `metalflake`, `chrome`, `spectraflame`, `clear`, or null. The API MUST reject unknown finish keys.

#### Scenario: Admin selects valid color

- **WHEN** an authenticated admin saves a car with `color_key` `brown`
- **THEN** the system persists the car successfully

#### Scenario: API rejects unknown color key

- **WHEN** an authenticated admin submits `color_key` `maroon`
- **THEN** the system rejects the request with a validation error

### Requirement: Admin color form uses structured inputs

The admin car form MUST provide: (1) a **Color** dropdown populated from `car_colors` (English labels), (2) an optional **Color 2** dropdown for two-tone/livery (disabled when Color is Multicolor), (3) an optional **Finish** dropdown (`Metallic`, `Matte`, `Metalflake`, `Chrome`, `Spectraflame`, `Clear`, or none), and (4) an optional **Paint name** text input with helper text indicating it is shown on the detail page only and not used in search or filters. When **Clear** finish is selected, **Color** MAY be left unset.

#### Scenario: Admin sets color without finish

- **WHEN** an authenticated admin selects Color `Red` and leaves Finish empty
- **THEN** the system stores `color_key=red` and `color_finish=null`

#### Scenario: Admin sets paint name

- **WHEN** an authenticated admin enters Paint name `Rosso Corsa`
- **THEN** the system stores `color_name` as trimmed text

#### Scenario: Admin sets clear translucent body

- **WHEN** an authenticated admin selects Finish `Clear` and leaves Color unset
- **THEN** the system stores `color_finish=clear` and `color_key=null`

#### Scenario: Admin sets spectraflame finish

- **WHEN** an authenticated admin selects Color `Red` and Finish `Spectraflame`
- **THEN** the system stores `color_key=red` and `color_finish=spectraflame`

### Requirement: Public detail displays composed color phrase

On public car detail pages, when `color_key` is set, the system MUST display a single composed inline phrase combining base color and finish (when finish is set) using the visitor's active locale. When `color_name` is set, the system MUST display it on a separate metadata row labeled **Paint name** (en) or **Nome da Cor** (pt), showing the stored text without translation.

#### Scenario: Portuguese metallic red display

- **WHEN** a visitor views a car with `color_key=red` and `color_finish=metallic` on a `/pt` page
- **THEN** the color metadata shows an inline phrase equivalent to "Vermelho metalizado"

#### Scenario: English paint name row

- **WHEN** a visitor views a car with `color_name` "Championship White" on an `/en` page
- **THEN** a row labeled "Paint name" displays "Championship White"

#### Scenario: Paint name omitted when unset

- **WHEN** a visitor views a car with no `color_name`
- **THEN** no paint name metadata row is shown

#### Scenario: Clear finish without color key

- **WHEN** a visitor views a car with `color_finish=clear` and no `color_key` on a `/pt` page
- **THEN** the color metadata shows an inline phrase equivalent to "Translúcido"

#### Scenario: Chrome silver display

- **WHEN** a visitor views a car with `color_key=silver` and `color_finish=chrome` on an `/en` page
- **THEN** the color metadata shows an inline phrase equivalent to "Chrome silver"

### Requirement: Legacy color migration

The system SHALL provide a one-time migration mapping existing `cars.color` free-text values to `color_key`, `color_finish`, and/or `color_name` where possible. Unmapped non-empty legacy values MUST be preserved in `color_name` when a `color_key` cannot be determined.

#### Scenario: Legacy Red maps to color_key

- **WHEN** migration runs against a car with `color` "Red"
- **THEN** the car receives `color_key=red` and `color_finish=null`

#### Scenario: Legacy OEM name maps to color_name

- **WHEN** migration runs against a car with `color` "Championship White"
- **THEN** the car receives an appropriate `color_key` if inferable (e.g. `white`) and `color_name` "Championship White"

