---
tags: [replex, decisions]
updated: 2026-12-11
---

# Pipeline first, and what RePlEx is (2026-12-11)

Written with Rayyan on 2026-12-11, after the [competitor sweep](../marketing/competitor-audit-2026-12-11.md). It records what RePlEx builds first, the method behind a verdict, and what is deliberately left out. Back to the [docs hub](../README.md).

## What RePlEx is

The core is one thing, the pipeline. You give it a skill and point it at your project. It runs the skill against that codebase and tells you whether, in your context, the skill actually helps. If it doesn't, it rewrites the skill's context to fit, using cited best practices from Anthropic, OpenAI and others, then tests again. The verdict is project specific, not a global star rating.

Everything else that came up (a best-skills leaderboard, an AI best-practices news feed, a repo diagram tree) is secondary. The leaderboard and the news feed are intake sources that feed the pipeline's queue. The diagram tree is a commodity and is out for now.

## How a verdict is earned

- **Oracle, the project's own test suite.** The suite decides pass or fail, so no human and no second model is grading the output. This is the SWE-bench approach, the repo's own tests as the judge.
- **Tasks from git history, not the suite.** The suite judges correctness, it does not say what to build. So mine tasks from real commits. Take a past commit, revert it, ask the agent to redo it with and without the skill, and grade by the tests that commit touched. That yields task and answer-key pairs from real work.
- **Negative controls.** Run a sham skill that should do nothing. If the measurement moves on the sham, it is noise, not signal. Gate A lacked this, which is part of why it could not produce a stable verdict.
- **Source of truthing.** The best practices used in the rewrite step must be real and cited, not invented by the model. This keeps the adapt step honest.
- **Enough repeats.** Agents are nondeterministic and suites can be flaky. Gate A failed partly on too few repeats, so run each task enough times to separate signal from flake.

## Scope for v1, correctness skills first

A test suite can only see correctness. It catches bug-finding, test-writing, debugging and security-fix skills, the ones whose whole claim is "makes the code more correct." It is nearly blind to style, architecture, planning, UI and token-cost skills, which is most of them. So v1 judges only what the suite can see and says so plainly. Reporting "no measurable difference" for a style skill would be true about the tests and wrong about the help. Style and process skills need a softer oracle later (token and latency counters, held-out human rating), and that is a separate, less trustworthy build.

## Core versus commodity

**Core, the reason to exist.** The pipeline, negative controls and source of truthing. These are the same thing, rigor nobody else offers, and they are what makes an independent tester worth trusting.

**Intake feeds, optional.** A tested-skills leaderboard and an AI best-practices feed. They populate the pipeline's queue. They are not the product.

**Commodity, deferred or cut.** Repo diagram trees, a news feed as its own product, a star-ranked leaderboard. Many tools do these and Claude and Codex draw diagrams on request. Each one is maintenance that dilutes the moat.

**The all-in-one harness is a later goal, not v1.** The integration thesis is real, heavy users juggle tools. But a platform on day one competes on breadth with funded tools and hides the one thing only RePlEx has. Earn the harness after the core has users.

## Money model

Free to use. Bring your own key, connect your Claude or Codex, or pay for API usage at a slight markup. Bring-your-own-key is now standard across Cursor, Zed and JetBrains, so it carries none of the differentiation. It is plumbing, not a reason anyone shows up.

## Why pipeline first, on the demand

The all-in-one harness has more raw demand, but it is saturated and well funded. The pipeline has less raw volume and far more unmet demand, and that demand sits with the heavy AI user this is built for.

The [competitor sweep](../marketing/competitor-audit-2026-12-11.md) and a follow-up demand sweep on 2026-12-11 found the question asked constantly and answered by nobody. Reddit threads a year deep ask "are skills actually useful" and "has anyone done a systematic evaluation of whether skills meaningfully improve Claude", 30 to 165 comments each. Independent testers keep publishing "I tested 100 skills, 7 survived". A study titled "Do Agent Skills Actually Help in Real-World Software Engineering" reportedly tested 49 skills and found 39 made no difference, 7 helped and 3 made things worse (numbers are secondhand from a write-up, not yet checked against the paper). The pain is real and unserved.

Pipeline first does not forfeit the big demand. The pipeline's tested verdicts are the free content that intercepts the large "best Claude skills" searches, and that content funnels heavy users into the tool with proof the roundups cannot match.

## The one experiment that de-risks all of it

Your own repo, one correctness-type skill, five to ten reverted real commits, run with and without the skill, graded by those commits' tests, plus a sham skill as a negative control. If the with-versus-without delta separates and the sham shows no effect, the core works and it is the thing Gate A could not do. If it does not separate even here, that is the red flag worth knowing before anything is built on top.

## Where this sits with Gate A

This depends entirely on the measurement working. Gate A failed on synthetic tasks that were too easy. This is the per-project, test-suite-graded, git-mined version of the same question, and real tasks are harder and more discriminating, so it may fix what sank Gate A. Prove the core before building any shell.
