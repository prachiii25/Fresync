# Fresync Requirements

## Problem

Supermarkets receive many products in multiple batches. Manual expiry checks can miss expired or near-expiry stock, causing avoidable waste and missed return opportunities.

## Goal

Track stock batch by batch, identify expiry risk early, and give staff a clear view of what needs attention.

## First-demo scope

The first demo includes:

1. Batch entry.
2. Arrival check before stock is accepted.
3. Daily expiry monitoring and urgency groups.
4. A simple dashboard for stock at risk and expired stock.

Future enhancements must remain separate from delivered functionality.

## Functional requirements

### FR-1: Record a batch

Staff can identify a product by barcode or by entering product details and record its expiry date, quantity, supplier, and shelf location. Each delivery is represented as its own batch. Invalid or missing required data produces an actionable validation message.

### FR-2: Check incoming stock

Before a batch is accepted, Fresync compares its expiry date with the store-local current date and reports whether it is expired, short-dated, or acceptable. The short-date threshold is configurable and shown to the user.

### FR-3: Monitor existing batches

Fresync checks active batches daily and groups them by urgency. Expired batches must be distinguishable from batches that are still in date. If a scheduled check fails, the system must show that the data may be stale or calculate status when the dashboard is opened.

### FR-4: Show a simple dashboard

The dashboard summarizes active stock at risk and expired stock. It may show estimated value at risk only where unit cost is known, and must identify that value as an estimate.

## Requirements beyond the first demo

The following are planned features, not first-demo requirements: CSV upload; ranking by quantity, days remaining, and sales rate; markdown suggestions; shelf-check tasks with action recording; supplier return reminders; and a money-lost metric. Add these only in later milestones.

## Future enhancements (unbuilt)

- Smart reorder advice for products that often expire.
- What-if discount simulator.

Keep these enhancements separate in project and resume descriptions until implemented and validated.

## Non-functional requirements

- **Correctness:** all expiry decisions use the store's local calendar date and handle today/past/future dates consistently.
- **Traceability:** batches remain separately identifiable through entry and monitoring.
- **Usability:** urgency, next step, and configured threshold are understandable at a glance.
- **Reliability:** a missed daily run is visible; it must not silently present stale status as current.
- **Data quality:** quantities cannot be negative; dates and required product details are validated.
- **Security:** protect supplier and inventory data with appropriate access controls before production use.
- **Maintainability:** expiry classification is shared by arrival checks, alerts, and dashboard summaries.

## First-demo acceptance criteria

- A user can record two batches of the same product with different expiry dates and see them separately.
- An already-expired arrival is flagged before acceptance.
- An arrival within the configured short-date window is flagged and the threshold is visible.
- A daily view groups at-risk, expires-today, and expired batches correctly using the store-local date.
- The dashboard's at-risk and expired totals agree with the underlying batch list.
- Missing cost data does not appear as zero financial loss.
