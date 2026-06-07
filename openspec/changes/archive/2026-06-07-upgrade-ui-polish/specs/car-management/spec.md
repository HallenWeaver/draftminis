## ADDED Requirements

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
