# RePlEx architecture v0

See also `docs/features/skill-factory.md` for the skill factory, library and news pipeline, which reuse these stages.

Status: sketch for review (ticket P1). Nothing here is built yet except the probes noted in `SPEC.md`.

## The pipeline

Every idea goes through the same stages. An idea can be a news item, a pasted link or Reel, an existing skill, or something you describe. Each stage writes evidence, so the user can see exactly why an idea moved on or stopped.

```mermaid
flowchart LR
  F[Found] --> U[Understood] --> S[Safety check] --> B[Built] --> C[Context cost] --> T[Tested] --> V[Verdict]
  V -->|helps| I[Install with undo]
  V -->|no effect / hurts| R[Rejected, published]
  S -->|unsafe| X[Blocked]
  I --> M[Monitor: re-test on new model, setup health]
```

| Stage | What happens | Evidence stored | Can stop the idea? |
|---|---|---|---|
| **Found** | It arrives from the research feed, a pasted link or upload, the skill registry, or a description | Source URL, source tier, raw text or transcript | No |
| **Understood** | An LLM pulls out what it is, the claim, the kind (rule, skill, hook, setting, workflow) and which project types it fits | Structured breakdown, with quotes from the source for each claim | Yes, if there's no actionable claim |
| **Safety check** | Static scan for prompt injection, hidden instructions, secrets, network or shell calls in hooks, then an LLM judge and blocklist check. We rewrite the idea instead of copying its text. | Findings with line references | Yes, it's blocked |
| **Built** | Turned into the smallest artifact that expresses it. Short "don't" rules are preferred over long examples, per WebDev-Skills-Bench. | The artifact files, plus a diff | No |
| **Context cost** | Measures the always-loaded tokens it adds, and checks overlap and conflict with the existing setup | Token delta, conflicting rules | Warns; the user can still test |
| **Tested** | Lab runs: baseline, length-matched placebo, the tip alone, and the stack. Includes trap tasks (negative tests). | Run records, hidden test results, traps, tokens, cost | No, the result goes to Verdict |
| **Verdict** | Pre-registered rules decide between helps, helps cheaper, no effect, hurts and inconclusive | Summary with n and the deltas vs baseline and placebo | Yes |
| **Install** | A local companion applies it to the user's repo as one git commit, after showing a plain-English diff | Commit SHA, so undo is a revert | User decides |
| **Monitor** | Re-tests when a new model ships. The setup health check finds what to cut. | New runs, verdict changes | Can recommend removal |

## Components

```mermaid
flowchart TB
  subgraph Cloud
    W[Web app<br/>Next.js]
    DB[(Supabase<br/>Postgres + auth + storage)]
    Q[Job queue<br/>table in Postgres]
    WK[Workers<br/>ingest, understand, safety, build]
    LAB[Lab runner<br/>sandbox per run]
    FEED[Research feed<br/>RSS, arXiv API, GitHub releases]
  end
  subgraph User machine
    CLI[replex companion<br/>CLI + Claude Code plugin]
    REPO[User repo + .claude setup]
  end
  W <--> DB
  FEED --> Q
  W --> Q
  Q --> WK --> DB
  WK --> LAB --> DB
  CLI <--> DB
  CLI --> REPO
```

- **Web app.** Uses Next.js and Supabase, the founder's stack. Screens are Pipeline, Item detail, Paste, My setup, Research feed and Lab results.
- **Queue and workers.** A Postgres jobs table polled by Node workers, one job per stage. No extra queue service until it's needed.
- **Lab runner.** The CLI in this repo. It runs in a sandbox, a throwaway container per run, with no secrets and egress limited to the model API and package registries. The first pilot runs on Claude Haiku.
- **Research feed.** Tiered sources pulled via feeds and APIs, never scraped against terms. Items enter the queue at Found.
- **Local companion.** A small CLI and Claude Code plugin. It reads the user's `.claude` setup for the context check, and applies installs as a git commit. Cloud never writes to the user's machine directly. The user's code stays local unless they opt in to cloud testing on their repo.

## Source-of-truth tiers

| Tier | Examples | How it's treated |
|---|---|---|
| Official | Anthropic docs and engineering blog, OpenAI docs and cookbook, Google DeepMind, NVIDIA developer blog | Trusted for "what the tool supports". Still tested for "does it help". |
| Research | arXiv (cs.SE, cs.CL, cs.AI), conference papers, replicated benchmarks | Weighted by replication. A single preprint is labelled as such. |
| Practitioner | Named engineers' blogs and repos, e.g. Simon Willison, Martin Fowler, Matt Pocock | Candidate tips, must pass the Lab |
| Viral | Instagram, TikTok, X posts pasted by users | Lowest trust. Always shown as unverified until tested. |

## Data model (first cut)

- `sources`: id, name, tier, feed_url
- `items`: id, source_id, url, title, raw_text, kind, project_types[], created_by
- `stage_events`: id, item_id, stage, status (queued | running | passed | failed | blocked), evidence jsonb, started_at, finished_at
- `artifacts`: id, item_id, files jsonb, always_loaded_tokens, version
- `lab_runs`: id, artifact_id, task_id, condition_id, repeat, model, result jsonb (the `RunRecord` from the spec)
- `verdicts`: id, artifact_id, model, verdict, summary jsonb, rules_version
- `setups`: id, user_id, repo_name, snapshot jsonb, always_loaded_tokens, checked_at
- `installs`: id, user_id, artifact_id, repo_name, commit_sha, status (installed | undone)

## Trust boundaries

1. **Everything pasted or fetched is untrusted.** It's only ever read as data by the Understood and Safety stages. It's never run, and never copied into an artifact word for word.
2. **Built artifacts run only inside the Lab sandbox** until they get a verdict.
3. **Installs happen locally, through the companion.** The user sees the diff and approves it, and undo is a git revert.
4. **Hidden tests never enter an agent workspace before grading.** Peeking is detected and counted as a trap violation (full isolation comes with containers).
5. **Verdict rules are versioned** and can't be changed after results are in.

## Context and bloat checks (on demand first)

- **Always-loaded tokens.** The base Claude Code prompt, plus CLAUDE.md, skill descriptions and MCP tool schemas. Measured with an isolated probe run (the probe in `SPEC.md` showed 34k for bare Claude Code on Haiku).
- **Overlap and conflict.** Rules that say opposite things, or several skills competing for the same trigger.
- **With/without test.** Runs the user's own tasks with each skill removed, to find what to cut.
- **Cadence.** The setup check runs when the user asks, since it costs their tokens. Our Lab re-tests on a schedule and whenever a new model ships.
