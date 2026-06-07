# ui-primitives Specification

## Purpose
TBD - created by archiving change upgrade-ui-polish. Update Purpose after archive.
## Requirements
### Requirement: Shared UI primitives

The system SHALL provide reusable UI components under `src/components/ui/` including at minimum: `Button`, `Input`, `Select`, `Textarea`, `Badge`, `Card`, and `Skeleton`. Components MUST consume existing CSS theme tokens (`primary`, `background`, `border`, etc.) and support dark and light themes.

#### Scenario: Public page uses primitives

- **WHEN** a visitor interacts with the homepage filter form
- **THEN** filter controls use styled `Select` and `Input` primitives rather than unstyled native elements alone

#### Scenario: Admin page uses same primitives

- **WHEN** an authenticated admin edits a car
- **THEN** form fields use the same `Input`, `Select`, and `Button` primitives as the public site

### Requirement: Button variants

The `Button` component SHALL support variants: `primary` (purple accent), `secondary`, `ghost`, and `link`. Buttons MUST include visible focus rings for keyboard navigation.

#### Scenario: Primary action styling

- **WHEN** a visitor submits the search form
- **THEN** the submit control renders as a primary button using the brand purple accent

### Requirement: Skeleton loading states

The `Skeleton` component SHALL be used to indicate loading for featured cars and search results grids.

#### Scenario: Search in progress

- **WHEN** a visitor submits filters and results are loading
- **THEN** the results area displays skeleton placeholders until data arrives

