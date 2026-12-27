# Agent and contributor guidance

## Product truth

- Treat [Requirements.md](Requirements.md) as the first-demo scope and [Decisions.md](Decisions.md) as the decision log.
- The first demo is batch entry, arrival check, daily alerts, and a simple dashboard.
- Smart reorder advice and the what-if discount simulator are future enhancements and must not be presented as implemented until they are built and validated.
- Mark planned or proposed architecture and stack choices as such.

## Working in this repository

- Inspect the existing project and its local instructions before changing code.
- Preserve unrelated user changes and avoid committing unrelated files.
- Keep each change small and explain the user-visible behavior it enables.
- Validate expiry calculations at yesterday, today, the short-date boundary, and the day after it.
- Keep batch quantities, dates, supplier, and location associated with the correct batch.
- Update [Progress.md](Progress.md) only when implementation is verified.
- Do not claim tests or checks were run unless they were.
