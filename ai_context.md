# Fresync AI Context

## Product in one sentence

Fresync tracks supermarket stock batch by batch, identifies expiry risk early, and tells staff what needs attention.

## Current first-demo scope

Build only the core demo: batch entry, arrival check, daily expiry alerts, and a simple dashboard. Batch details include product/barcode, expiry date, quantity, supplier, and shelf location.

## Product rules

- Every delivery batch is distinct; do not merge expiry dates into product-level stock.
- Compare expiry dates using the store's local calendar date.
- Show the near-expiry threshold to staff and make it configurable.
- Keep expired stock separate from stock that is still in date.
- Show a financial estimate only when cost data exists.
- Distinguish proposed architecture from implemented behavior.

## Not in the first demo

CSV import, markdown recommendations, sales-rate ranking, shelf action recording, supplier return reminders, and money-lost reporting belong to later workflow phases.

## Future enhancements, unbuilt

- Smart reorder advice for products that often expire.
- What-if discount simulator.

Do not claim these are implemented or list them as completed resume features until built and validated.

## Source of truth

Use [Requirements.md](Requirements.md) for scope, [Decisions.md](Decisions.md) for decisions, and [Progress.md](Progress.md) for verified implementation status.
