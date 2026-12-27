# Fresync Roadmap

Roadmap items describe intent, not completed work. See [Progress.md](Progress.md) for verified implementation status.

## Phase 1 — First demo

**Goal:** demonstrate that staff can record deliveries and see expiry risk early.

- Batch-wise stock entry with barcode or product details
- Arrival check for expired and short-dated stock
- Daily monitoring with urgency groups
- Simple dashboard for at-risk and expired batches
- Validate date handling and demo with sample data

## Phase 2 — Store workflow

**Goal:** support larger deliveries and close the loop on staff actions.

- CSV upload with row-level validation and import summary
- Risk ranking using quantity, days remaining, and sales rate
- Markdown suggestions with explainable inputs
- Shelf-check task list and recorded move-forward, discount, or remove actions
- Supplier return-window reminders
- Financial loss reporting based on available cost data

## Future enhancements — separate and unbuilt

- **Smart reorder advice:** suggest smaller orders for products that often expire.
- **What-if discount simulator:** compare likely outcomes of different discounts.

These remain future work until implemented and validated. Do not list them on a resume as completed features before then.
