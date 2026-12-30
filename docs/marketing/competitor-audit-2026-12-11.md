---
tags: [replex, marketing]
updated: 2026-12-11
---

# Competitor audit, 2026-12-11

The first RePlEx sweep, using the competitor-sweep skill. Back to the [docs hub](../README.md).

Status: **step 1 done.** Steps 2 to 4 (read each competitor's pages, compare, rank what to build) haven't started.

## 1. Who buyers meet

### How it was run

- Five buyer questions, in the buyer's words. Reuse these next month so results compare.
- **Google: tested** (2026-12-11, logged out, Claude's in-app browser on Rayyan's Mac). The cloud session's headless browser got the CAPTCHA; the in-app browser served normal results on all five. No check was bypassed.
- **ChatGPT: tested** (2026-12-11, logged out, in-app browser). It loaded past the Cloudflare check. Logged out has no reliable search toggle, so read its answers as the default model with inconsistent retrieval, not a clean "search on" run.
- **Claude web search: tested** (the search tool in the earlier session). It isn't Google, so treat it as one more engine, not a stand-in.
- Two extra verdict-framed queries ("which Claude Code skills actually work", "independent review of Claude Code skills") were run in Google and ChatGPT on top of the registered five, because the how-to phrasings name no competitors. Logged separately in [AI citations](ai-citations.md).

All results read 2026-12-11. Full rows are in [AI citations](ai-citations.md).

### What each question surfaced (Claude web search)

| Question | Who got named | RePlEx named? |
|---|---|---|
| "how do I know if a Claude Code skill actually works" | Anthropic's skill testing guide and skill-creator post, MLflow's skill evaluation post, a "test without an LLM judge" Medium post, Tessl registry and skills.sh "skill-tester" skills, Superpowers' testing doc, a Towards Data Science post on skill firing rates | No |
| "best Claude Code skills" | Roundups by Snyk, Firecrawl, Composio, Taskade, Tella, SSOJet and others. Products they name most: Superpowers, anthropics/skills, gstack, GSD, Caveman, Vercel's skills | No |
| "is gstack worth it" | SaaSHub, ToolNavs and claude-codex.fr reviews, a bswen guide. One review notes gstack's benchmarks are its own, not independent | No |
| "test AI coding tips with and without" | General tips posts (Augment Code, freeCodeCamp, 16x Engineer, VirtusLab's "controlled experiments"). Nobody owns this question | No |
| "what is RePlEx" | replx (a Node CLI), rplex (a Go lexer), replex (an infrastructure company Cisco bought in 2021), the `replex()` function in Palo Alto's Cortex XQL | No |

### Competitor list for step 2

Direct, they answer "does this skill work?":
- **Anthropic skill-creator evals** (claude.com). Free and official, with skill vs no-skill comparisons.
- **Tessl task evals and registry** (tessl.io). With and without a skill, plus a registry.
- **MLflow skill evaluation** (mlflow.org). Open-source tracing and scoring.
- **Self-run stack evals.** gstack and mstack publish their own with/without numbers. Vendors grading themselves.
- **Community "skill-tester" skills** on skills.sh and the Tessl registry.

Indirect, they answer "which skills should I use?":
- **Roundup posts.** Snyk, Firecrawl, Composio and Taskade. Buyers meet these first for "best skills". They're unverified and often written by vendors.
- **Directories.** skills.sh and SaaSHub.

### What step 1 already shows

- **RePlEx isn't findable,** which is expected before launch. The bigger problem is the name. Google reads "RePlEx" as "reflex" and shows the dictionary. "replex" already means a Cisco-acquired company, a Palo Alto query function, and several unrelated products (a workout tracker, a Plex tool, a supplement brand). Worse, ChatGPT named a near-namesake in our own lane: "RepleX", an AI-agent testing tool on PyPI. The brand collides, and now it collides inside the category too.
- **"Does this skill work?" has answers, but they're mostly DIY or vendor-run.** Anthropic, Tessl and MLflow give you tools to test your own skill. gstack and mstack grade themselves. The registered five surface no independent verdict service. But the extra "independent review" query turns up early movers: GitHub's Terryc21/skill-reviewer (a skill that reviews other skills), an "I installed 40 skills, three survived" write-up on Towards AI, and a Reddit thread testing five review skills. So the lane is not empty, it's thin and unbranded. Nobody owns tested, independent verdicts at scale yet.
- **Logged-out ChatGPT is an unreliable witness.** On "independent review" it named "AI Craftbook" (50 skills tested) and "Topbot" (46 configs) with precise pass/fail counts we could not verify and that look invented. Treat its citations as leads to check, not facts.
- **"Test tips with and without" has no owner.** Nobody targets that question yet.
- **Roundups decide what gets installed,** and none of them test anything. That's the gap RePlEx's verdict cards aim at.

## 2. The sites at a glance

Not started.

## 3. Where we stand

Not started.

## 4. What to implement

Not started.
