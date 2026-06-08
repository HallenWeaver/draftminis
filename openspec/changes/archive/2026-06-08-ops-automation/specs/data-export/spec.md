## MODIFIED Requirements

### Requirement: Scheduled backups are out of scope

The application MUST NOT implement automated or scheduled in-app backup generation (no cron, background jobs, or scheduled API calls that produce ZIP exports). Operational backup practices (manual export cadence, volume snapshots, restore procedures) MUST be documented in the project README as part of deployment operations.

#### Scenario: No cron export

- **WHEN** the application runs without admin interaction
- **THEN** the system does not automatically generate or upload backup files

#### Scenario: Ops runbook references manual export

- **WHEN** a maintainer reads the README backup runbook
- **THEN** the runbook describes using the admin **Download backup** action as the primary logical backup mechanism
