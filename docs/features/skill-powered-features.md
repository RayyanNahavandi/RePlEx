# Skill-powered features (plan, 2026-12-03)

Rayyan's direction: some outside skills can become RePlEx features, but only after they go through our own Lab. This doc says how each would work and what it has to pass.

## The feature gate

Every skill-powered feature goes through the same path as a tip, with evals that fit the feature:

1. **Safety check.** Network calls, keys, cookies, shell use, publishing. Licence check: MIT or similar, credited.
2. **Context and cost check.** Tokens loaded, minutes and dollars per use. Each feature gets a cap.
3. **Lab evals.** Creative or research output has no unit tests, so we use:
   - a fixed eval set with a hand-built answer key or rubric,
   - an LLM judge from a different model family than the generator,
   - blinded comparison against a plain baseline (same model, no skill),
   - calibration: the judge must agree with Rayyan's own ratings on at least 80% of a 20-item sample before its scores count.
4. **Verdict.** Ship only if it beats the plain baseline on the rubric by the margin set before the run, within the cost cap.
5. **Beta behind a flag.** Measure real use (repeat use, time saved, corrections) before it's on for everyone.

## 1. Research engine, built on last30days ideas (first)

**Job:** find what the AI world is talking about this month, so the Lab knows what to test next and the Inbox shows real trends.

**How:**
- A scheduled worker runs a trimmed version of last30days: the query plus scoring by engagement, and source fetchers.
- **Official APIs only.** Hacker News (Algolia API), YouTube Data API, GitHub search and releases, arXiv, and Reddit's official API (check commercial terms first). X only through the paid API, if at all.
- **No browser-cookie reads and no scraping services.** This avoids the terms-of-service problem we hit with Instagram.
- Output goes to the pipeline's Found stage, with a trend score (engagement, number of independent sources) next to the trust tier. Viral but low-trust items get tested; they don't get promoted.
- MIT licence: credit last30days in the code and on the Sources page.

**Lab gate:**
- 10 research questions with answer keys, for example "the most discussed Claude Code workflows in October 2026".
- Scored on recall of key items, share of valid sources, duplicates and cost per query.
- Must beat plain web search by at least 15 points on recall, at under $0.50 per query.

## 2. Anatomy-style "explain it as a machine" figures (second)

**Job:** a memorable figure that explains a project, or a Lab result, as a physical object. Two uses:
- **Our own public reports and landing page.** For example, the Lab drawn as a test rig with baseline, placebo and tip lanes. This is cheap, because we make a few, and it's great for sharing.
- **An optional "poster" of a user's project.** On request, slow and premium. Never the default view.

**How:**
- Runs as an async job in the worker (it needs Chrome for its checks).
- The result is cached and shown on the project's map page.
- **Every number in the figure must come from the project map or Lab data.** The figure carries a note saying the machine is a metaphor, and the map is the source of truth.
- Sized as "Figure" only (40–80 parts). Heroes are too slow and expensive per user.
- Loaded only when asked. It is never installed in the user's own setup, because its broad trigger and ~8k tokens would bloat every session.

**Lab gate:**
- **Its own 5 evals, plus 5 of ours.** Two of ours: a project map, and a verdict report.
- **Fact check.** Every label and number must match the source data.
- **Comprehension test.** 5 non-technical founders look at the figure or at the level-1 map for 60 seconds, then explain the product. The figure must do at least as well as the map.
- **Cost cap.** Under 30 minutes and under $5 per figure.

## 3. Founder desk, a lean "chief of staff" (third)

**Job:** route business questions to the right advisor and keep a decision log.

**Push back:** the chief-of-staff skill pulls in about 20 advisor skills plus a context engine. That's the bloat our research warns about, and it overlaps the committee skill we already have.

**How:**
- Our own thin router (about 1k tokens).
- It sends idea and strategy questions to the committee, marketing questions to a marketing advisor (marketing-psychology, if it passes), and others only when a tested advisor exists.
- It reuses `docs/decisions/`-style logs per project.
- We borrow chief-of-staff's routing matrix and decision-log format (MIT, credited), not the whole suite.

**Lab gate:**
- 15 founder questions, with a blinded rubric: specific to the company's facts, evidence cited, a clear next step, no invented facts.
- Compared against plain Claude with the same company context.
- Must win on at least 60% of pairwise judgments.
- Must stay under 4k tokens loaded per question.
- Also tracks "questions asked" and "corrections needed" (the "think three steps ahead" metric).

## Order and timing

Core validation (Gates A and B in the committee record) still comes first. The research engine is first among the features because it feeds the Lab and the public verdicts that Gate B needs. Anatomy comes second, for our own reports. The founder desk comes last.
