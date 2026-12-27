# Fresync Tech Stack

This is a proposed stack for the first demo, not a claim about the current implementation. Confirm it against the actual repository and deployment constraints before building on it.

## Proposed choices

- **Frontend:** React with TypeScript for batch entry forms, arrival results, alerts, and dashboard.
- **Backend:** Python with FastAPI for validation and JSON endpoints.
- **Database:** SQLite for a single-machine demo; PostgreSQL when the app needs shared, concurrent store use.
- **Scheduling:** a daily command/job using the same expiry service as the API. Keep the first deployment simple; use a managed scheduler or worker when deployed.
- **Import/export:** defer CSV import until the store workflow phase.
- **Tests:** use the test framework already present in the repository; add focused checks for date boundaries, batch totals, and arrival validation.

## Stack constraints

- Make the store timezone and near-expiry threshold explicit configuration.
- Avoid a separate rules engine for the first demo; keep expiry classification in one small service.
- Keep database models and API responses batch-oriented.
- Store secrets in environment configuration, never in committed source files.
- Do not add sales analytics or discount modeling until trustworthy sales data is available.

## Implementation status

Proposed only. Update this document when the actual stack is selected and working in the repository.
