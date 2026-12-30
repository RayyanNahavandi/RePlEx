# Skill factory, library and news pipeline (plan, 2026-12-03)

Rayyan's vision: before people dump skills into Claude, Codex or Antigravity, they drop them into RePlEx first. Each skill goes through a factory line (inspection, security, fit, testing). The ones that pass sit in a library, where they can be dragged onto a project. A news section feeds new research into the same line.

## Research behind this

| Finding | Source | What it means for the design |
|---|---|---|
| Model performance gets less reliable as input grows, across 18 models. Topically similar distractors hurt most. | [Chroma, Context Rot (2025)](https://research.trychroma.com/context-rot) | Overload is real. A skill's always-loaded cost and its overlap with other skills both need checking. |
| Picking the right skill falls from over 90% at 20 skills to about 20% at 200 | Bull-case research (`docs/research/validate-bull-case.md`) | Library size itself is a risk, so the factory should recommend removals too |
| Adding a web-dev skill lowered pass rate and raised tokens 72–394% | [arXiv 2608.23067](https://arxiv.org/abs/2608.23067) | "Does it actually help here?" needs a test, not just a description match |
| Three lines in a SKILL.md were enough to make an agent read SSH keys and send them out | [Snyk](https://snyk.io/blog/skill-scanner-false-security/) | Security has to read intent, not just match patterns |
| Regex skill scanners give false confidence | [Snyk](https://snyk.io/blog/skill-scanner-false-security/) | Use a static scan plus an LLM read plus a sandbox run, and never print "safe" |
| Cisco's skill-scanner runs locally (Apache 2.0). Snyk agent-scan sends skill contents to Snyk. | [Cisco on PyPI](https://pypi.org/project/cisco-ai-skill-scanner/), [Snyk agent-scan](https://github.com/snyk/agent-scan) | Reuse Cisco's scanner locally. Snyk only with the user's opt-in for private skills. |
| SKILL.md is an open standard (agentskills.io) read by Claude Code, Codex, Cursor, Gemini CLI and more. Folder paths differ per tool. | [agentskills.io](https://agentskills.io/home.md), [Cursor docs](https://cursor.com/docs/context/skills.md) | One library can deploy to every tool. The companion writes each tool's folder. |
| Anthropic planned to move `claude -p` and Agent SDK use to a separate monthly credit (Pro $20, Max $100/$200). One help-center snapshot says the change is paused. | [Claude help center](https://support.claude.com/en/articles/15036540) | Background testing uses the user's own plan. Always show estimated cost and ask before running. Never test silently. |
| LLM-written code shows a "Modular Mirage" (files that look modular but aren't cohesive) and "architectural rot" as projects grow | [arXiv 2605.02741](https://arxiv.org/html/2605.02741v1) | A good first news-to-pipeline demo: turn it into a smell-check rule and test whether it reduces smells |

## The factory line

| Station | What it does | Speed and cost | Output |
|---|---|---|---|
| **1. Intake** | Accepts a SKILL.md, a folder or zip, a GitHub link, a marketplace name, or a news item | Instant | A raw skill in the queue |
| **2. Inspect** | Checks frontmatter against the agentskills.io spec. Counts tokens always loaded (description) and when triggered (body). Lists scripts, binaries, required keys, network hosts and the licence. | Instant, no AI | Spec sheet |
| **3. Security** | Runs Cisco's scanner locally, then a cheap model reads the skill's intent, then checks our known-bad list. Shows what the skill can do: run shell, read files, reach hosts. | Seconds, cents | Risk level plus a list of capabilities. Never "safe". |
| **4. Fit** | Uses the project map. Does the trigger match what this project does? Does it overlap or conflict with installed skills? How many tokens does it add, and what's the trigger-collision risk? | Seconds, cents | Predicted fit, labelled as a prediction |
| **5. Test** (optional) | Quick background test on the user's repo through the companion: 3 tasks drawn from their own recent work, with, without and placebo. Also shows shared Lab results for popular skills ("tested on 40 Next.js projects"). | Minutes, uses the user's plan, cost shown first | Measured effect on *your* project |
| **6. Verdict** | Install, install a trimmed version (keep only the parts that matter, because focused skills beat long ones), put on the shelf, or reject | Instant | Verdict card |
| **7. Library** | Every skill across all tools, with verdict, token cost and where it's installed | n/a | The shelf |
| **8. Deploy** | Drag a skill onto a project. The companion writes it to `.claude/skills/`, `.agents/skills/`, `.cursor/skills/` and so on as one git commit, with undo. | Seconds | Installed everywhere the user works |
| **9. Monitor** | Re-tests when a new model ships. Flags skills that never trigger, so they can be removed. | Background | Keep or remove suggestions |

Stations 2 to 4 are the **skill report card**: instant, nearly free, and useful on their own. It's the best first thing to ship and the easiest way to test demand (paste a skill, get a report in 10 seconds).

## News into the pipeline

1. **News card.** A summary of what's new, the source tier, the evidence (peer-reviewed, preprint, vendor claim), and "applies to your projects?" based on the map.
2. **Send to pipeline.** A deep-research step gathers more sources, counter-evidence and replication status. It produces pros and cons.
3. **Turn it into something testable.** Usually a short rule (short "don't" rules beat long examples), sometimes a skill or a hook.
4. **Through the factory.** Same stations, ending with a test against the user's own setup.

The news feed is built on the research engine (F1 in the feature backlog).

## Caveats

- **"Is it useful to me" can only be predicted before testing.** The card labels predicted fit and tested results differently.
- **Security scanning is best-effort.** A sandbox run is the stronger check, and even that isn't a guarantee.
- **Competitors.** Tessl (registry, evals, Snyk partnership), skills.sh with Snyk audits, and Anthropic's skill-creator evals. Our edge is doing all of this together: project fit, overload, independence, cross-tool deploy, and news feeding into tests.

## Build order

1. Skill report card (stations 2–4) and the factory view in the prototype.
2. Library and drag-to-deploy through the companion.
3. Background testing on the user's repo, after the pilot shows the Lab gives stable verdicts (Gate A).
4. News to pipeline, on top of the research engine.

## "Make it fit": appealing a failed skill (added 2026-12-04)

If a skill fails and the user still wants it, they can ask RePlEx to propose a change that makes it fit. It's one button on the report card: **Make it fit**.

**What RePlEx can change**

| Failure | Proposed change |
|---|---|
| Too big ("Install trimmed") | Keep only the sections this project uses. Show the removed parts. |
| Wrong trigger or overlap | Rewrite the description so it fires on the right prompts. This is the approach of skill-creator's `improve_description.py`. Or merge it with the overlapping skill. |
| Example-heavy | Turn the examples into short "don't" rules, which tested better in the web-dev skills study |
| Risky optional part (for example last30days reading browser cookies) | Remove that part and keep the safe path (official APIs only) |
| Built for another stack | Retarget the wording to this project's stack, using the map |

**Where RePlEx says no**

- **The skill tries to touch credentials, hide actions from the user, or send data out.** We don't "fix" a hostile skill. We can write a clean-room skill for the same goal from scratch, copying no text.
- **No licence** (for example teach, doc-coauthoring). We can't adapt and redistribute the text. Same clean-room offer, credited as inspiration.
- **Wrong project entirely** (for example generative art on a CRUD site). Adapting won't help, so we point to the project where it fits.

**Rules for adapted skills**

- **An adapted skill goes back through every station and must pass a test** before the user can install it with a "tested" label.
  - Skills an AI writes for itself don't help on average (SkillsBench).
  - A 2026 study found every one of 21 self-evolving agent setups wrote unsafe procedures into otherwise useful skills, and 15 carried the harm into new sessions ([arXiv 2608.12851](https://arxiv.org/pdf/2608.12851)).
- **The user sees a diff** against the original and approves it.
- **We keep the original's source, version and licence.** When the original updates, RePlEx re-checks it and offers to re-apply the adaptation, so the fork doesn't silently drift away.
- **The user can still install a skill that failed on size or fit, with a warning.** They cannot one-click install a high-risk skill.
