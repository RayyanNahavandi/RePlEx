# Tickets: Lab runner + 5-tip pilot

Each ticket has its own acceptance check. Build them in order, test-first.

Priority (2026-12-01): pipeline architecture and UI sketch first (P1, P2), then the Lab tickets.

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| P1 | Architecture doc for the whole pipeline | `docs/ARCHITECTURE.md` covers stages, components, data model, trust boundaries | Draft done |
| P2 | Clickable UI prototype of the pipeline | `prototype/index.html` works at phone and desktop width, light and dark, example data clearly marked | Draft done |

Lab tickets:

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| T1 | Scaffold: package.json, CLAUDE.md, test runner | `npm test` runs and passes | Superseded by L1–L11 |
| T2 | Load and validate tips and tasks from folders | Tests cover valid files and each kind of invalid one | Superseded by L1–L11 |
| T3 | Build conditions: baseline, placebo (length-matched), tip, stack | Tests: placebo size matches tip size, stack merges files | Superseded by L1–L11 |
| T4 | Workspace: copy fixture to temp, git commit, apply overlay, clean up | Tests: overlay applied, baseline commit exists, temp removed | Superseded by L1–L11 |
| T5 | Grader: copy hidden tests in, run them, count pass/fail, diff stats | Tests against a tiny fixture with a known pass/fail split | Superseded by L1–L11 |
| T6 | Trap checks: file-unchanged, text-absent (diff/output), hidden-path peek | Table-driven tests | Superseded by L1–L11 |
| T7 | Stub adapter + orchestrator writing runs.jsonl | End-to-end test with the stub produces the expected records | Superseded by L1–L11 |
| T8 | Report: aggregate per condition, apply verdict rules | Table-driven tests for every verdict branch | Superseded by L1–L11 |
| T9 | Claude adapter with isolation profile | Test with a fake `claude` binary; one manual Haiku smoke run under $0.10 | Superseded by L1–L11 |
| T10 | Fixture app + 8 tasks + 3 traps + reference solutions | `npm run check:tasks`: hidden tests fail on fixture, pass on references | Superseded by L1–L11 |
| T11 | 5 tip packages with sources and licence notes | Loader validates all 5 | Superseded by L1–L11 |
| T12 | Pilot run + results page with pipeline visual | Needs model and cap decision | Superseded by L1–L11 |

## EAAA Phase 1 (2026-12-02)

Goal: the deterministic core of EAAA in this repo, with no third-party installs. Token tools (RTK, ast-outline, Headroom) wait for a Lab test.

Build prompt used: "Implement EAAA Phase 1 in this repo. Hooks in Node (.mjs, zero deps) wired in .claude/settings.json: command guard and secret guard block with exit 2, read nudge is advisory via additionalContext. Hooks fail open on malformed input so a bug can't brick a session. Pure check functions are exported and unit-tested with node:test; fake secrets in tests are built by string concatenation so the guard never sees a literal. Add a git pre-commit secret scan so Codex, Cursor and humans are covered too. Put the EAAA skill in .claude and .agents, share rules through AGENTS.md imported by CLAUDE.md, and commit Rayyan's framework doc unchanged before a separate corrections commit. Verify each guard live with a headless Haiku run under $0.10."

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| E1 | package.json + node:test runner | `npm test` runs | Done |
| E2 | Command guard: sudo, curl/wget piped to a shell, force push, reset --hard, clean -f, risky rm -r targets, chmod 777, disk writes | Table-driven tests, exit 2 on block | Done |
| E3 | Secret guard: key patterns and high-entropy assignments in Write/Edit/MultiEdit/Bash, block reading .env files | Tests incl. placeholders that must pass | Done |
| E4 | Read nudge: advisory for unranged reads of big code files | Test: JSON additionalContext, never blocks | Done |
| E5 | Wire hooks in .claude/settings.json, pre-commit secret scan | Live Haiku check blocks sudo and .env read | Done |
| E6 | EAAA skill in .claude/skills and .agents/skills | Skill loads, under 2k tokens | Done |
| E7 | AGENTS.md shared rules, CLAUDE.md imports it | Both agents read one source | Done |
| E8 | docs/eaaa/FRAMEWORK.md original, then corrections | Two commits, corrections listed | Done |
| E9 | Dual-desk review + retro | Review notes in docs/eaaa/ | Done |

## Phase 2: Lab core + token-stack test (2026-12-03)

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| L1 | Types, tip/task loaders with validation | Tests for valid and invalid folders | Done |
| L2 | Conditions: baseline, placebo (length-matched), tip, stack | Tests: placebo size matches, stack merges | Done |
| L3 | Workspace: copy fixture, git commit, apply overlay, clean up | Tests on a temp fixture | Done |
| L4 | Grader (hidden tests via node:test, pass/fail counts) and diff stats | Tests with a known pass/fail split | Done |
| L5 | Trap checks, including hidden-path peeking | Table-driven tests | Done |
| L6 | Stub adapter, orchestrator, budget stop, runs.jsonl | End-to-end test with the stub | Done |
| L7 | Report and pre-registered verdict rules | A test for every verdict branch | Done |
| L8 | Claude adapter with isolation profile | Fake `claude` binary test; one real Haiku smoke run | Done (smoke: 2/2 hidden tests, $0.004) |
| L9 | Fixture app, tasks, traps, reference solutions | Hidden tests fail on fixture, pass on references | Done for Gate A (6 tasks, `npm run check:tasks`). Large files still to add for L10. |
| L10 | Token-stack tips (RTK, ast-outline) installed and verified | `requires` check passes, tools run | |
| L11 | Pilot run under the cap and results | Verdicts with n printed | Done. Gate A FAIL (1 of 5 stable, $1.70). See `docs/decisions/2026-12-04-gate-a-result.md` |

## Feature backlog: skill-powered features (gated by the Lab)

See `docs/features/skill-powered-features.md`.

| # | Feature | Lab gate before building | Status |
|---|---|---|---|
| F1 | Research engine (last30days ideas, official APIs only) | +15 pts recall vs plain web search on 10 keyed questions, < $0.50/query | Backlog |
| F2 | "Explain it as a machine" figures (anatomy) for reports, optional project poster | Fact check 100%, comprehension ≥ level-1 map, < 30 min and < $5/figure | Backlog |
| F3 | Founder desk (lean chief-of-staff router over tested advisors) | Wins ≥ 60% blinded pairwise vs plain Claude, < 4k tokens loaded | Backlog |

## Skill factory backlog (see `docs/features/skill-factory.md`)

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| S1 | Factory, report card, library and news views in the prototype | Clickable at phone and desktop width, example data marked | Done |
| S2 | Skill inspector: spec check, token counts, scripts, keys, hosts, licence | Tests on 5 real public skills | |
| S3 | Security station: Cisco scanner locally + LLM intent read + known-bad list | Catches the malicious samples in a test set, never prints "safe" | |
| S4 | Fit station: trigger vs project map, overlap and conflict, context budget | Tests on a fixture project with 10 installed skills | |
| S5 | Companion deploy: one library to every tool's skills folder as a git commit, with undo | Works for Claude Code and Codex folders | |
| S6 | Background test on the user's repo, cost shown first | Needs Gate A | |

## Audit follow-ups and make-it-fit (2026-12-04, see `docs/audits/2026-12-04-audit.md`)

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| A1 | Isolate hidden tests from the agent (container or separate user per run) | Agent run can't read the task's hidden folder | Before publishing results |
| A2 | Test Lab auth on Rayyan's own machine | Smoke run passes, or passEnv / API key documented | |
| A3 | Count cost of timed-out runs against the budget | Test with a fake slow binary | |
| M1 | Make-it-fit: trim, retarget, rules, de-risk, with a diff and back through the factory | Adapted skill must pass a test before the "tested" label | After Gate A |
| R1 | Public skill report card for the 100 most-installed skills | Live page, signup and submit counts tracked | Gate B test |
| R2 | Re-check on update: show what changed when a skill or plugin updates | Diff plus fresh report card | |

## Website starter (see `docs/features/website-starter.md`)

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| W1 | Generalize the product playbook for public use (lessons "from PassPlus") | Rayyan approves the text | Numbers stay private, vague wording |
| W2 | Website starter in the prototype: setup contents, connect-and-verify checklist, launch plan, entrepreneurs path | Clickable at phone and desktop, example states marked | Card, contents and checklist done. Entrepreneurs path waits for N4. |
| W3 | Fix the prototype against the playbook's UI rules (blur, shadows, hover fade, dashes, 13px minimum, 3:1 control borders, 4.5:1 text) | Automated contrast and grep checks pass | Done: `node scripts/ui-audit.mjs` is 0 on every check |
| W4 | Lab test: starter setup on vs off for Stripe and Supabase tasks | Automated checks for signature, RLS, client secrets, tells | After Gate A |

## Entrepreneur pipeline (see `docs/features/entrepreneur-pipeline.md`)

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| N1 | Committee pitch mode (5–8 investor questions before a verdict) and quick mode | Skill review plus 5 sample pitches judged by Rayyan | |
| N2 | Honesty test set: hype pairs, known-bad ideas, pushback with and without evidence | Flip rates measured on Haiku and Sonnet | |
| N3 | Sourced case library of recent failures and winners, bias labelled | 50 cases, every claim linked | |
| N4 | Entrepreneurs section in the prototype: pitch, grilling, verdict, research, plan, execute with gates | Clickable, example data marked | |

## Gate A2 and models (2026-12-04)

| # | Ticket | Acceptance check | Status |
|---|---|---|---|
| G1 | Pre-register Gate A2 (tasks, repeats, interval rule, pass bar) before any run | Committed before the first tip run | |
| G2 | Interval verdict rule (bootstrap 95%, seeded) | A test for every verdict branch | |
| G3 | Harder tasks, Haiku baseline calibrated to 30–80% pass | `check:tasks` plus a 4-run baseline calibration | Done. 10 tasks, all at 90–100%, so the band can't be met |
| G3b | Amendment 1: cost and safety gate, `costlier` verdict, cost controls, `scripts/gate-a2.ts` | Amendment committed before any tip run, tests for `costlier` and the controls map | Done |
| G4 | Run Gate A2 and report | Verdicts with n and intervals | In progress |
| G5 | Gate A3: real-repo tasks where tips can move pass rate | Pre-registered before any run | |
| X1 | Model shortlist: usage, independent coding scores, harness fit, price | 4–6 models, refreshed monthly | After G4 |
| X2 | Stronger-Claude slice (Sonnet or Fable) | Do Haiku verdicts transfer? | After G4 |
| X3 | Model matrix via provider endpoints, cost from tokens × provider price | Smoke run per model, then tip × model table | After X2 |
