# Fresync Architecture

## Purpose

Fresync helps supermarket staff track expiry risk at the stock-batch level. The first demo covers batch entry, an arrival check, daily alerts, and a simple dashboard. This document describes a proposed architecture; it does not claim these components have been implemented.

## First-demo shape

Use a small web application with a browser UI, a JSON API, and a relational database. Keep expiry calculations in a domain/service layer so the arrival check, daily alert view, and dashboard use the same rules.

```text
Staff browser
    │ HTTPS / JSON
    ▼
Web API ── domain services (batch validation, expiry status, summary)
    │
    ├── relational database (products, batches, locations, suppliers)
    └── daily scheduler (refreshes alert snapshot / records check time)
```

For a local demo, the API and scheduler can run in one process and use SQLite. A deployed version can move to PostgreSQL and a separate scheduler without changing the domain rules.

## Core records

- **Product:** stable product identity, name, barcode (optional), and optional category.
- **Supplier:** name and optional contact/return-policy details.
- **Location:** store area or shelf identifier.
- **Batch:** product, supplier, location, received date, expiry date, received quantity, remaining quantity, and optional unit cost.
- **Expiry check:** check time, batch, calculated days remaining, and resulting status. The first demo may calculate this at request time instead of storing a history.

Quantities belong to a batch, not only to a product. Expiry dates are calendar dates; use the store's configured timezone when deciding what “today” means. Do not infer an expiry date when the user has not supplied one.

## Main flows

### Batch entry and arrival check

1. Staff find a product by barcode or enter product details.
2. Staff enter batch expiry, quantity, supplier, and shelf location.
3. The API validates required fields and checks the batch expiry against the store-local date.
4. The UI reports an expired, short-dated, or acceptable arrival before the batch is saved/accepted. Short-dated thresholds must be configurable; the demo should show the threshold used.

### Daily monitoring

The dashboard requests all active batches and calculates days remaining. A daily scheduled run can refresh a stored snapshot or create a run timestamp; the UI should still be able to calculate current status if the scheduled run was missed. Group batches into clear urgency bands, with expired stock separate from stock that is still saleable.

### Dashboard

Show counts and quantities for at-risk and expired batches, plus an estimated value at risk only when unit cost is available. Label estimates as estimates and never treat missing cost data as zero loss.

## Expiry status rules

Let `days_left = expiry_date - store_local_today` in whole calendar days. The exact short-date band is a store setting and must be visible to staff. At minimum, distinguish:

- **Expired:** `days_left < 0`; remove from sale and follow store policy.
- **Expires today:** `days_left = 0`; urgent review.
- **Near expiry:** `0 < days_left <= configured_threshold`.
- **In date:** beyond the configured threshold.

The first demo does not calculate sales-rate rankings or markdown recommendations. These are later work and need reliable sales history and store-approved rules.

## API outline

Names are illustrative until implementation:

- `POST /api/products` — create or find a product.
- `POST /api/batches` — validate and record a batch; return its arrival status.
- `GET /api/batches?status=...` — list active batches and their current status.
- `GET /api/dashboard` — return at-risk and expired summary counts and available value estimates.
- `POST /api/monitoring/run` — run or refresh daily expiry checks (could be internal-only).

Use server-side validation, stable IDs, clear error responses, and pagination for lists. CSV import, markdown tasks, and supplier-return reminders are beyond the first-demo implementation unless explicitly added to a later milestone.

## Operational and privacy notes

Store only data needed for stock management. Keep credentials and environment-specific settings out of source control. Log check failures and import errors without logging secrets. A production deployment should add authentication, role permissions, backups, and audit history before staff rely on it operationally.
