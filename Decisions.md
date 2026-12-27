# Fresync Decisions

This is the decision log. Proposed choices are marked **Proposed** until implemented and reviewed.

## D-001 — Track inventory by batch

- **Status:** Accepted
- **Decision:** Expiry date and quantity are stored on each batch rather than only on the product.
- **Reason:** One product can arrive in multiple deliveries with different expiry dates and locations.
- **Consequence:** Staff views and summaries must preserve batch identity.

## D-002 — Keep the first demo deliberately small

- **Status:** Accepted
- **Decision:** First demo scope is batch entry, arrival check, daily alerts, and a simple dashboard.
- **Reason:** These demonstrate the core value of catching expiry risk early.
- **Consequence:** CSV upload, markdown suggestions, shelf task recording, and supplier-return reminders are not first-demo acceptance criteria.

## D-003 — Expiry status uses store-local calendar dates

- **Status:** Accepted
- **Decision:** Compare the expiry date with today's date in the store's configured timezone; show expired, expires today, near expiry, or in-date status.
- **Reason:** Expiry labels are calendar dates and staff need consistent daily results.
- **Consequence:** The near-expiry threshold must be configurable and visible; date-boundary behavior needs explicit validation.

## D-004 — Proposed MVP stack

- **Status:** Proposed
- **Decision:** Use a TypeScript browser UI, Python API, and relational database; use SQLite for a local demo and PostgreSQL for a shared deployment.
- **Reason:** This keeps the demo easy to run while retaining a clear path to multi-user deployment.
- **Consequence:** Confirm the stack against the implementation environment before scaffolding. See [tech_stack.md](tech_stack.md).

## D-005 — Do not present unbuilt enhancements as delivered features

- **Status:** Accepted
- **Decision:** Smart reorder advice and a what-if discount simulator stay in the future section until implemented and validated.
- **Reason:** Product and resume claims must match working software.
- **Consequence:** Keep roadmap, README, and project descriptions explicit about current status.
