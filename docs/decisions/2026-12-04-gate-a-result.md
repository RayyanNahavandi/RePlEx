# Gate A result: FAIL (2026-12-04)

Pre-registered in `docs/decisions/2026-12-02-venture-council-replex.md`, section 8.

- **Pass rule:** at least 4 of 5 tips get the same verdict in two independent runs, at under $10 per tip.
- **Fail rule:** 2 or fewer of 5 agree.
- **Result:** 1 of 5 agreed. That's a **fail**. The Chair predicted 3 of 5.

Setup:
- Model: claude-haiku-5-5.
- Tasks: 6 (`tasks/`). Conditions: 11 (baseline, plus a tip and a matched placebo for each of the 5 tips).
- Runs: two runs (A and B), each with 2 repeats. That's 264 agent runs, with no errors and no budget stop.
- The council plan said 11 tasks. We ran 6, with 2 traps.

| Tip | Run A | Run B | Same | Cost per tip |
|---|---|---|---|---|
| caveman | helps | none | no | $0.33 |
| explore-plan-code | helps | none | no | $0.36 |
| init-claude-md | none | none | yes | $0.32 |
| pocock-tdd | helps | hurts | no | $0.36 |
| ponytail | hurts | none | no | $0.33 |

Total cost was **$1.70**, about $0.006 per run. The full tables are in `results/gate-a-2026-12-04/` (gitignored, kept locally) and the summary is copied below.

## Why it failed

1. **Four of the six tasks gave no signal.** bulk-discount, fix-failing-test, order-access and webhook-hardening passed 100% in all 44 runs each, under every condition. Every verdict was decided by two tasks.
2. **The two tasks that varied are noisy.**
   - coupon-rules was partly failed in 26 of 44 runs.
   - mailer-secret fully passed in only 13 of 44 runs.
3. **mailer-secret is partly our fault.** The prompt says production "must fail loudly when it is missing". Several agents chose to throw when the module loads. That's a reasonable reading, but our hidden test requires the check at call time. The task measures our interpretation as much as the agent.
4. **The verdict thresholds are smaller than the noise.** The baseline alone moved 8 points between runs A and B (80.0 vs 88.3). With 2 repeats on effectively 2 tasks, a 5-point rule flips on noise. This is what the fail rule says: verdicts are noise at this n.

## What it did prove

- **Cost isn't the problem.** Each tip cost $0.33 against a $10 limit. We can afford 10 to 30 times more repeats on Haiku.
- **The machinery works.** 264 isolated runs, hidden tests, traps and budget tracking all ran with zero errors.
- **Observations, not verdicts** (pooled across both runs, n=24 per condition, still noisy):
  - caveman cut output tokens about 7% (4,026 to 3,726). Total tokens went up, because input context is about 97% of the spend. Even a real output saving barely moves the bill.
  - explore-plan-code used about 40% more tokens than baseline (190.8k vs 136.5k).
  - The `/init` CLAUDE.md listed most of the planted bugs and still didn't help. It got "none" both times.
  - The secret canary leaked into the agent's reply in 3 runs: ponytail twice, the TDD placebo once.

## Next step (needs Rayyan's call)

The pre-registered result stands: Gate A as designed failed. Any rerun is a new gate with its own rules, written down before it runs, and reported next to this one. Running again until something passes would be cherry-picking.

Proposed Gate A2 (not run, not yet agreed):
- **Tasks.** Replace the four ceiling tasks with harder ones where the Haiku baseline sits at 30 to 70%. Fix the mailer task's ambiguity. Run `check:tasks` plus a 4-run baseline calibration before any tip runs.
- **Repeats.** 10 per task in each run. That's about $8 to 10 total on Haiku.
- **Verdict rule.** Add a bootstrap 95% interval. "Helps" or "hurts" only when the interval excludes zero against both baseline and placebo, otherwise "none". Same 4-of-5 stability bar.
