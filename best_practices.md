# Fresync Best Practices

## Inventory and expiry data

- Keep stock and expiry dates at batch level.
- Validate required fields, positive received quantities, and non-negative remaining quantities.
- Preserve dates as dates, not timestamps. Apply the store timezone only when determining today's date.
- Make the short-date threshold explicit in configuration and in the UI.
- Keep expiry status classification in one shared service so entry, alerts, and dashboard totals agree.
- Record adjustments rather than silently changing a batch's received quantity.

## Alerts and dashboard

- Group urgency clearly and separate expired items from saleable items.
- Include enough detail to locate a batch: product, expiry date, quantity, supplier, and shelf location.
- Show when the last daily check ran and surface stale or failed monitoring.
- Treat missing cost or sales data as unknown, never as zero.
- Explain the inputs behind any risk ranking or recommendation when those features are implemented.

## Imports and staff actions

- For future CSV import, validate the full file, show row-level errors, and summarize what will be created before committing records.
- Make retries safe so an interrupted import does not silently duplicate batches.
- When shelf tasks are implemented, record who took an action and when, subject to the store's access policy.
- Treat supplier return windows as supplier-specific data; avoid inventing a return deadline.

## Engineering and delivery

- Keep business rules independent from UI components and database details.
- Use clear API validation errors and avoid exposing internal stack traces to staff.
- Add authentication and role-based access before exposing real inventory data beyond a local demo.
- Back up production data and verify restore procedures.
- Keep credentials out of source control; document required environment variables.
- Update Progress.md only after verifying the feature in the running implementation.
- Do not list future enhancements as delivered work on a resume before implementation and validation.
