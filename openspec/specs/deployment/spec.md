# deployment Specification

## Purpose
TBD - created by archiving change ops-automation. Update Purpose after archive.
## Requirements
### Requirement: Automated deploy on push to main

The repository MUST include a GitHub Actions workflow that deploys the Fly.io application when changes are pushed to the `main` branch. The workflow MUST use the Fly CLI with a `FLY_API_TOKEN` repository secret and MUST NOT embed credentials in workflow files.

#### Scenario: Push to main triggers deploy

- **WHEN** a commit is pushed to the `main` branch
- **THEN** GitHub Actions runs the deploy workflow and executes a Fly remote deploy for the configured app

#### Scenario: Deploy uses secret token

- **WHEN** the deploy workflow runs
- **THEN** it authenticates to Fly using the `FLY_API_TOKEN` secret without printing the token in logs

### Requirement: Deploy setup documented for maintainers

The project README MUST document how to create and configure the `FLY_API_TOKEN` GitHub secret, which branch triggers deploys, and how to verify a successful deployment.

#### Scenario: New maintainer configures CI deploy

- **WHEN** a maintainer follows the README deploy setup instructions
- **THEN** they can add the required GitHub secret and understand that pushes to `main` deploy production

### Requirement: Custom domain runbook documented

The project README MUST document the steps to attach a custom domain on Fly.io: certificate creation, DNS configuration, updating `AUTH_URL`, and updating the Google OAuth redirect URI to match the production URL.

#### Scenario: Admin adds custom domain

- **WHEN** a maintainer follows the custom domain runbook
- **THEN** they can configure DNS, Fly certificates, and auth URLs for the new domain without undocumented steps

### Requirement: Backup and restore runbook documented

The project README MUST document operational backup practices: recommended backup frequency, using admin **Download backup**, optional Fly volume snapshots, and restoring via admin **Import backup** (full replace), including a recommendation to export production before importing.

#### Scenario: Maintainer plans disaster recovery

- **WHEN** a maintainer reads the backup runbook
- **THEN** they understand how to create a restorable ZIP backup and how to restore it to production

