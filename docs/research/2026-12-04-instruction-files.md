---
tags: [replex, research]
added: 2026-12-04
source: Rayyan
---

# What the research says about instruction files and rules

From Rayyan's research, 2026-12-04. Links not yet rechecked by Claude.

* Long instruction files don't help. The largest study ([ETH Zurich](https://arxiv.org/abs/2602.11988)) found they didn't raise task success and added over 20% to cost. Anthropic and OpenAI both say to keep these files short and only add a rule after the agent gets something wrong twice.
* Rules that must always hold need hooks, not text. Anthropic's own docs say Claude may decide a written rule doesn't apply. An [independent study](https://arxiv.org/abs/2611.27112) found a rules file acted as advice, while a real block stopped every forbidden request. Your secret and destructive-command hooks are already the right kind of setup.
* Planning first and checking the work are what everyone agrees on. Anthropic, OpenAI, Boris Cherny (who built Claude Code) and Simon Willison all say it.

## How it lines up with our own Lab

- Gate A, 2026-12-04: the `/init` CLAUDE.md got "no effect" in both runs, even though it listed most of the planted bugs. That fits the first point. See [Gate A result](../decisions/2026-12-04-gate-a-result.md).
- Our guards in `.claude/hooks/` are the hook kind. They blocked sudo, `.env` reads and force pushes in live headless runs.
- These are testable claims for the Lab: "short rules beat long ones", "a hook beats the same rule as text", "plan first helps".
