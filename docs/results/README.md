---
tags: [replex, results]
updated: 2026-12-08
---

# Lab results

The record of every Lab run that counts toward a gate or a decision. Back to the [docs hub](../README.md).

## Rules

- Every gate, calibration and pilot run is copied here as soon as it ends, pass or fail, before anyone reads the results into a decision.
- Files are copied unchanged from `results/`. Raw run files (`*.jsonl`) are the source of truth. Reports and summaries are derived from them.
- Each folder has a `SHA256SUMS` file. Check it with `sha256sum -c SHA256SUMS` inside the folder.
- Nothing here is ever edited. A rerun or a fix goes in a new folder with its own date, and the decision doc says why.
- Runs that failed for reasons outside the Lab (like a usage limit) are listed below instead of copied.

## Log

| Date | Folder | What | Outcome | Decision |
|---|---|---|---|---|
| 2026-12-04 | [gate-a-2026-12-04](gate-a-2026-12-04/report.md) | Gate A, 264 runs, $1.70 | FAIL, 1 of 5 tips stable | [[2026-12-04-gate-a-result]] |
| 2026-12-04 | calibration-a2-2026-12-04 | Gate A2 baseline calibration, 2 rounds, 40 runs, $0.37 | Every task at 90–100% | [[2026-12-04-gate-a2-plan]] |
| 2026-12-04 | not copied | Gate A2 control pilot, first try | 57 of 60 runs hit the weekly usage limit. Void | [[2026-12-04-gate-a2-plan]] |
| 2026-12-08 | [gate-a2-pilot-2026-12-08](gate-a2-pilot-2026-12-08/report.md) | Gate A2 control pilot, 60 runs, $0.52 | Both controls landed. Costly +124% tokens, terse -53%. 0 errors | [[2026-12-04-gate-a2-plan]] |
