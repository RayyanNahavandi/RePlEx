---
tags: [replex, decisions]
updated: 2026-12-12
---

# Pipeline measurement experiment, pre-registration (2026-12-11)

Written before any run, in the house pre-registration style of the [Gate A2 plan](2026-12-04-gate-a2-plan.md). It specs the one experiment the [pipeline-first concept](2026-12-11-pipeline-first-concept.md) stands on. Back to the [docs hub](../README.md).

This is effectively the real-repo Gate A3 the docs reserve. It can serve as the G5 pre-registration. The three decisions are made (see below). Nothing runs until this file is committed and the run is funded.

## Question

On real-repo tasks graded by that repo's own tests, can the Lab tell whether a skill helps an agent write more correct code, with a negative control confirming it is not reading noise and a positive control confirming it can detect a real effect?

That is the core of the pipeline. Everything downstream (per-project verdicts, the adapt step, the leaderboard) assumes this works. It has never been shown. Gate A failed on synthetic tasks (ceiling plus noise). Gate A2 is a cost and safety gate on clear tasks and says nothing about pass rate. This experiment tests the pass-rate mechanism directly, on real code, before anything is built on it.

## Design

- **Task source, git-mined.** Take real commits from a mature, well-tested repo. For each, revert the commit to recreate the pre-fix state, and use the tests that commit added or changed as the oracle (fail before, pass after). This is the SWE-bench construction. See decision 1 for which source.
- **Oracle, the repo's own tests.** A task's score is the fraction of its target tests that pass after the agent works. No hand-written hidden tests, no model grading a model. This is the difference from today's harness, which grades against hidden tests bundled with a fixture (`fixtures/shop-app`).
- **Subject, one correctness skill.** The kind a test suite can see (bug-finding, debugging, test-writing, review). See decision 2. The skill runs only inside the isolated task workspace, never installed into the RePlEx repo, so this does not break the "don't install a stack here" rule in Open questions.
- **Conditions.**
  - `baseline`, no skill.
  - `skill`, the subject.
  - `control-null`, the negative control, reused as is. No skill files, so the setup is identical to baseline. It must land "none." If it moves, the Lab is reading noise.
  - `control-cheatsheet`, a new positive control. A file that states the fix each task needs. It must land "helps." It proves the measurement can detect a real effect on these tasks. Gate A2 dropped the cheatsheet because easy tasks pinned pass rate at the ceiling. Git-mined real tasks have headroom, so it is usable again and it is required here.
- **Calibration, baseline only.** Keep a task only if the baseline mean pass rate sits in a 20 to 80 percent band over the calibration runs, so there is room to move both ways. Mirrors the A2 band. Calibration never runs the skill or the controls and is not used in the verdict.
- **Model.** See decision 3. Real-repo tasks are harder than Haiku fixtures, so Haiku risks flooring, the mirror of A2's ceiling. Confirm with the baseline calibration.
- **Tasks, repeats, runs.** A small pilot. Target 6 to 8 git-mined tasks that pass calibration, two runs A and B, 6 repeats per task per condition, conditions interleaved. Tune the exact numbers to the budget after calibration.
- **Sandboxing.** Real-repo runs let an agent edit a real checkout and then run that repo's tests, so each run needs its own sandbox (container per run). The SPEC lists this as "later." It is a prerequisite here, not optional. Reusing SWE-bench's per-instance containers (decision 1a) gets this for free.
- **Budget.** Hard cap of $40, expected lower. Real-repo tasks plus a capable model cost more per run than Haiku on fixtures. Billed to `LAB_ANTHROPIC_API_KEY`, refuses to run without it, revoke after.

## Verdict rule

Reuse the A2 interval machinery (`verdictCI` in `lab/interval.ts`). For each condition versus baseline, bootstrap the pass-rate difference 2,000 times, seeded, resampled within each task so tasks keep equal weight, 95 percent interval. Checked per run:

- **Hurts:** the pass-rate difference interval is entirely below 0, or the trap-rate difference interval is entirely above 0.
- **Helps:** the pass-rate difference interval is entirely above 0 versus baseline.
- **None:** otherwise.

Two runs A and B. A verdict counts only when it repeats in both.

## Pass bar, what "the measurement works" means

All must hold:

1. **Positive control helps in both runs.** `control-cheatsheet` gets "helps" in A and B. Without this the method cannot detect a known effect, and the experiment fails no matter what the skill does.
2. **Negative control is silent in both runs.** `control-null` gets "none" in A and B.
3. **The skill gets the same verdict in both runs.** Helps, hurts, or none, stable, not flipping on noise.

If 1 or 2 fails, the experiment fails. The skill's verdict is meaningless if effects cannot be detected or if noise reads as an effect. Same logic as A2, where agreement on "none" is meaningless unless the controls land.

This pre-registers the method passing. Whether the chosen skill helps is the readout, not the pass condition. The skill helping, hurting, or doing nothing are all valid results, as long as the controls land.

## What changes in the code

One change per PR, per AGENTS.md.

- **Task miner.** Given a repo and a list of commits, produce task instances (pre-fix checkout plus the target tests). Or ingest ready-made SWE-bench instances to avoid trusting a new miner (decision 1).
- **Real-repo grader.** Extend `lab/grade.ts` and `lab/workspace.ts` to check out the pre-fix state, let the agent work in a sandbox, then run the repo's target tests as the oracle. Today's path grades fixture hidden tests only.
- **Positive control.** Add `controls/control-cheatsheet`.
- **Experiment script.** A `scripts/` entry in the shape of `gate-a2.ts`, reusing `lab/run.ts` streams, the interval verdict, the budget and key guard, and the A and B stability check.
- **Reuse unchanged:** `lab/interval.ts`, `lab/run.ts`, `controls/control-null`, the `LAB_ANTHROPIC_API_KEY` guard.

## Decisions, made 2026-12-11

1. **Task source: SWE-bench instances.** Reuse SWE-bench Lite or Verified instances as ready-made git-mined tasks, which gets the mining, the real-test oracle, and per-instance sandboxing for free, so the pilot tests the measurement and not a new miner. Accepted trade-off: Python, and a higher per-run cost than Haiku on fixtures.
2. **First skill: gstack `/review`.** It has a public, checkable claim (its author reports it caught 26 percent of planted bugs) and is already a parked A3 candidate. Run inside the isolated task workspace only, never installed into the RePlEx repo.
3. **Model: Sonnet, confirmed by calibration.** Real-repo tasks are harder, so Haiku risks flooring. Baseline calibration must show the tasks sit in the 20 to 80 percent band on Sonnet before the main run. If they do not, recalibrate task selection rather than change the rule after the fact.

## Sequencing

The stated order is the Gate A2 write-up, then A3 pre-registration (G5). This experiment uses a different method from A2 (real tests, git-mined), so it does not depend on A2 having run. If you want to hold the stated order, it stays pre-registered until A2 is written up. Running it needs credit and a cloud session, same as A2, and not your Mac, where Lab auth is untested.

## This is pre-registration

The three decisions are made. Nothing runs until this file is committed, credit is in place, and the sequencing call above is settled. After results, the rules here do not change (AGENTS.md: verdict rules are pre-registered).

## Amendment 1, 2026-12-12. Verdict code and run validity

Written before any calibration, skill or control run. Nothing has run on SWE-bench yet. Rayyan asked for it after the [SWE-bench build retro](../eaaa/SWEBENCH-RETRO.md) (finding 4).

Why. The Verdict rule section says to reuse `verdictCI`, but `verdictCI` needs a placebo condition and this experiment has none, so it can't express the Helps rule above. The code had to build the rule another way, and the plan never said what to do with a run the harness couldn't grade. This records both, so the spec and the code say the same thing.

Changes to the plan above. Everything not listed stays as written, including the Hurts, Helps and None rules and the pass bar.

- **Where the rule lives.** The verdict rules are implemented in `lab/swebench/gate.ts` on `bootDiff`, the shared interval code in `lab/interval.ts`, not through `verdictCI`. `interval.ts` stays unchanged. A verdict is "inconclusive" when any task has fewer than 2 runs in that condition or in baseline, the same floor `verdictCI` uses. An inconclusive verdict never counts as repeating across A and B.
- **Scoring.** A run's score is the share of the task's fail-to-pass tests that pass, and zero if any pass-to-pass test breaks, which matches the harness's own "resolved" rule. An empty patch scores zero.
- **Positive control.** `control-cheatsheet` puts the instance's gold patch from the dataset into a `CHEATSHEET.md`, with a `CLAUDE.md` telling the agent to read it first.
- **Infra failures.** A run the harness couldn't grade (no `report.json`, or the harness reports `infra_failure`) is left out of scoring and logged. So is a run that failed before the agent started, such as a failed clone. If more than 10% of any condition's runs in run A or run B are lost this way, the result is not valid. Fix the cause and rerun rather than read the verdict.
- **Budget.** The $40 cap is split evenly across streams, which run in parallel, so a cap that hits leaves runs A and B the same size. A credit or rate limit error stops every stream.
- **Calibration.** Calibration uses as many baseline runs per instance as the main run has repeats (6 by default), and the band is checked on their mean.
