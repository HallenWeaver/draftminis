## ADDED Requirements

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

The admin car list and car edit UI MUST provide a link to the public car detail page (`/cars/[id]`) opening in a new tab.

#### Scenario: Admin verifies public view

- **WHEN** an authenticated admin activates "View on site" for a car
- **THEN** the public car detail page opens in a new browser tab

## MODIFIED Requirements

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
