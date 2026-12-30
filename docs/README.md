# RePlEx docs

RePlEx is an independent tester for AI coding setups. The Lab runs a real coding agent on real tasks with and without a tip, and measures whether the tip helps.

Start with the spec, then the latest audit. The audit is the most honest read on where things stand.

## Where things stand (2026-12-12)

- **Gate A failed** (1 of 5 tips stable, $1.70). The tasks were too easy and repeats too few. See the [Gate A result](decisions/2026-12-04-gate-a-result.md).
- **Gate A2 is ready but waiting on credit.** The Lab key had $5 and the run needs about $16. Top it up to at least $20, then say "run Gate A2" in a cloud session on the replex environment. That runs `node scripts/gate-a2.ts` in the background, about 2,040 runs, 75 minutes. It refuses to start without the key. Don't run it from your Mac, since Lab auth there is untested. A2 is a cost and safety gate (amendment 1 in the [plan](decisions/2026-12-04-gate-a2-plan.md)). The control pilot passed.
- **Gate A3 is built but hasn't run.** It's pre-registered in the [pipeline experiment spec](decisions/2026-12-11-pipeline-experiment-spec.md), where amendment 1 covers how the verdict is built and when a run counts, and the code is merged (#8 to #13). It runs SWE-bench Verified tasks through the official harness with the skill (gstack's `/review`), a negative control and a cheatsheet positive control. The skill's files aren't in `tips/` yet. It needs a cloud Linux x86 box with Docker, Python `swebench`, a dataset snapshot and credit on the Lab key, so not your Mac. The order is a one-instance dry run, calibration, then the full run (see [SWE-bench setup](swebench-setup.md)). Before it runs, settle the sequencing call in the spec, which is whether to wait for the A2 write-up. Lessons from the build are in the [build retro](eaaa/SWEBENCH-RETRO.md).
- **Gate B** isn't a Lab run. It's verdict reports, a waitlist and the 10 interviews, and it needs Gate A to pass.
- **Competitor sweep** step 1 done 2026-12-11. Google and ChatGPT are now tested too (logged out, built-in browser on Rayyan's Mac), replacing the two "not tested" rows. Steps 2 to 4 haven't started. See the [competitor audit](marketing/competitor-audit-2026-12-11.md). Early findings: tested independent verdicts on other people's skills are thin but not unowned (a skill-reviewer skill and a couple of testers exist), the name "RePlEx" collides with other products in search, and the pipeline-first shape is in [the concept doc](decisions/2026-12-11-pipeline-first-concept.md).
- **Source link check** done, and all seven fixes are merged (#1 to #7). What's still unchecked is in [the link check](research/2026-12-08-source-link-check.md) follow-up.
- **Prototype** is live at https://claude.ai/artifact/FUnrD4YmsQFgGysKzk4WBs (version 10, all link fixes in).
- **How we ship:** code and prototype changes go as small PRs, one change each. Docs go straight to main (see AGENTS.md).
- **Environment:** the replex cloud environment is on unrestricted network since 2026-12-11, for the sweep. Narrow it back to a host list when the sweep is done.
- **Focus for two weeks:** Gate A2 write-up and the 10 interviews. Ask interviewees whether they use gstack or a similar stack. New ideas are parked in [Open questions](OPEN-QUESTIONS.md).
- **Results** are recorded in [Lab results](results/README.md).

## Core

- [Spec](SPEC.md) covers what RePlEx is, the Lab runner, the pre-registered verdict rules and the 5-tip pilot.
- [Architecture](ARCHITECTURE.md) covers the pipeline, components, data model and trust boundaries.
- [Tickets](TICKETS.md) tracks every phase and backlog with status.

## Decisions and reviews

- [Pipeline first, and what RePlEx is, 2026-12-11](decisions/2026-12-11-pipeline-first-concept.md) records the product shape, the test-suite plus negative-controls method, and the pipeline-first call over an all-in-one harness.
- [Pipeline measurement experiment, 2026-12-11](decisions/2026-12-11-pipeline-experiment-spec.md) pre-registers the real-repo, git-mined, test-graded run that de-risks the core (candidate Gate A3 / G5).
- [Lab results](results/README.md) is the record of every gate, calibration and pilot run, with raw data and checksums.
- [Venture Council, 2026-12-02](decisions/2026-12-02-venture-council-replex.md) holds the GO decision, Gate A and Gate B, the interview script and predictions. Review date is 2026-12-23.
- [Audit, 2026-12-04](audits/2026-12-04-audit.md) recommends freezing feature design, running Gate A and doing 10 interviews.
- [EAAA Phase 1 review](eaaa/PHASE1-REVIEW.md) and the [EAAA framework](eaaa/FRAMEWORK.md).
- [SWE-bench build retro, 2026-12-12](eaaa/SWEBENCH-RETRO.md) covers PRs #8 to #12 and the runner bugs to fix before Gate A3 runs.

## Gate A

Gate A asks whether the Lab can produce stable verdicts. The method is in the spec and the council decision. The run is L11 in the tickets, and the write-up is the [Gate A result](decisions/2026-12-04-gate-a-result.md). Runs land in `results/` (gitignored) first. Every run that counts is then copied unchanged into [Lab results](results/README.md) with checksums. That folder is the record.

## Features (all plans)

- [Website starter](features/website-starter.md), "the PassPlus setup"
- [Entrepreneur pipeline](features/entrepreneur-pipeline.md), idea to council to research to plan to execute
- [Skill factory](features/skill-factory.md), including "make it fit"
- [Skill-powered features](features/skill-powered-features.md), the research engine, figures and founder desk

## Open questions

The running list is [Open questions](OPEN-QUESTIONS.md). Topic-specific ones also live in their docs.

- Website starter, under "Open decisions for Rayyan"
- Entrepreneur pipeline, under "Where to push back"
- Audit, the S1 finding (no customer evidence yet) and the recommendation list

## Research

- [Competitor audit, 2026-12-11](marketing/competitor-audit-2026-12-11.md) and [AI citations](marketing/ai-citations.md)
- [Raw research notes](research/notes.md)
- [Source link check, 2026-12-08](research/2026-12-08-source-link-check.md): which prototype source notes need fixing
- [Instruction files and rules](research/2026-12-04-instruction-files.md): short files, hooks over text, plan and verify
- [Bear case](research/grill-bear-case.md) and [bull case](research/validate-bull-case.md)
- [Product research notes](research/2026-12-02-product-research-notes.md)
- [Official skills inventory](research/2026-12-03-official-skills-inventory.md) and [skill candidates](research/2026-12-03-skill-candidates.md)
- `research/replex-assessment.html` opens in a browser, not Obsidian
