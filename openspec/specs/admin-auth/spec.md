# admin-auth Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
### Requirement: Admin signs in with Google OAuth

The system SHALL authenticate administrators exclusively via Google OAuth. The system MUST NOT expose public registration or password-based login.

#### Scenario: Successful sign-in for allowlisted email

- **WHEN** a user completes Google OAuth and their email matches `ADMIN_EMAIL`
- **THEN** the system creates an authenticated session and grants access to admin routes and mutating API endpoints

#### Scenario: Rejected sign-in for non-allowlisted email

- **WHEN** a user completes Google OAuth and their email does not match `ADMIN_EMAIL`
- **THEN** the system denies access and does not create an admin session

### Requirement: Mutating routes require authentication

The system MUST require a valid admin session for all `POST`, `PATCH`, and `DELETE` API routes and all `/admin` UI routes except the login page.

#### Scenario: Unauthenticated mutation attempt

- **WHEN** an unauthenticated client sends a `POST` request to create a car
- **THEN** the system responds with HTTP 401 Unauthorized

#### Scenario: Authenticated admin mutation

- **WHEN** an authenticated admin sends a `PATCH` request to update a car
- **THEN** the system processes the request successfully

### Requirement: Public read routes remain unauthenticated

The system SHALL allow unauthenticated `GET` requests to public browse and featured endpoints.

#### Scenario: Visitor browses without login

- **WHEN** an unauthenticated visitor requests `GET /api/cars` with valid filter parameters
- **THEN** the system returns paginated car data without requiring a session

