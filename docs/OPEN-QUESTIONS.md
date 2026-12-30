---
tags: [replex, decisions]
updated: 2026-12-11
---

# Open questions

Back to the [docs hub](README.md).

## Waiting on Rayyan

- **Competitor sweep, steps 2 to 4.** Google and ChatGPT rows are now done (built-in browser, 2026-12-11). OK to start steps 2 to 4 (read each competitor's pages, compare, rank what to build)?
- **Network.** The replex environment is unrestricted since 2026-12-11. Narrow it back after the sweep?
- **Lab key credit.** The key has $5 and Gate A2 needs about $16. Top it up to at least $20, then say "run Gate A2". Revoke the key after the run.
- **Gate A2 tasks.** Haiku 5.5 aces every small, well-specified task we wrote (40 of 40 baseline runs at 90–100%). Pick the next move, see [[2026-12-04-gate-a2-plan]].
- **Freeze.** Two weeks with no new features while Gate A2 runs and you do 10 interviews?
- **Gate B measure.** Usage first (setups installed, checks run, return visits), with payment second?
- **Entrepreneur pipeline timing.** After Gate A2, with the honesty test set (N2) pulled forward? See [[entrepreneur-pipeline]].

## Decided

- 2026-12-11: All seven fixes from the [link check](research/2026-12-08-source-link-check.md) are merged (#1 to #7). What is still unchecked is listed in its follow-up.
- 2026-12-04: PassPlus numbers stay private. Public line is "Built by a solo founder whose product has reached thousands of visitors and has paying customers." See [[website-starter]].
- 2026-12-04: Gate A failed. The result stands, and Gate A2 is a new pre-registered gate. See [[2026-12-04-gate-a-result]].
- 2026-12-04: Models are chosen on purpose. Independent coding benchmarks are a filter, real usage and price decide, and the shortlist is refreshed monthly. We test tips across models, we don't rank models.

- 2026-12-04: Keep instruction files short and put must-hold rules in hooks, not text. See [instruction files research](research/2026-12-04-instruction-files.md).

## Later, with a cue

- **Parked ideas, 2026-12-08.** Not tickets. Revisit only after Gate A2 is written up and the 10 interviews are done, and only if an interview asks for it.
  - Setup plugin that scaffolds new projects and tidies messy ones. Test "does the scaffold help?" as a tip in Gate A3 first.
  - Reply style presets as a Starter setups option and a Lab tip category. Caveman's Gate A2 numbers are the first evidence.
  - Auto-branching a long chat. Built-in compaction plus docs/README "Where things stand" already cover it.
  - Full Sources of truth registry and build script. For now only the link check runs.
  - **Replicate gstack's `/review` claim in Gate A3** (added 2026-12-10). gstack (github.com/garrytan/gstack, 143k stars) reports its `/review` caught 26.2% of planted bugs (22 of 84) vs 3.6% (3 of 84) without it, measured by its own author. Cue: in the 10 interviews, ask "do you use gstack or a similar stack, and do you trust it?" If at least a few say yes, pre-register this as an A3 task when writing up G5. Don't install any stack in this repo meanwhile. pstack, mstack and astack are skipped for now (no testable claims, or too small).
  - **"Delusional goal, prove the floor" tip in Gate A3** (added 2026-12-11). A viral post: asking for 100x faster got 50–60x and a "not possible", but adding "prove it's the floor, don't touch the tests, time everything" beat 100x. One person, one function, 3 runs each, and the last prompt changed four things at once. Lab version, on several slow functions with more repeats: (1) "make it faster", (2) "make it 100x faster", (3) 100x plus prove the floor, (4) "make it faster" plus prove the floor, with no 100x. Condition 4 shows whether the delusional goal matters at all. Same cue as gstack: bring it back when pre-registering A3 (G5).
  - **Tested skills leaderboard, as a pipeline intake feed** (added 2026-12-11, reframed same day). Not the product. It is one optional intake source that populates the pipeline's test queue, alongside an AI best-practices feed. If built, rank by RePlEx's measured did-it-help score, never by stars, and re-test on a skill's version change, not on a clock ("constantly refresh" at Gate-A2 rates, ~$16 a run, would cost hundreds a cycle). The product shape, and why the pipeline comes first, are in [[2026-12-11-pipeline-first-concept]]. Cue: after the pipeline's core experiment works and the 10 interviews, not before.
- **Home with two projects.** When a second project is connected, Home needs a project switcher or totals.
- **Model matrix.** After Gate A2 and a stronger-Claude check: tip × model table across the shortlist.
- **Before publishing any verdict.** Hidden tests must be unreadable by the agent (ticket A1).
- **Your Mac.** Lab auth on your machine is untested (ticket A2).
- **Council review date:** 2026-12-23.
