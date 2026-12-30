# Skill candidates reviewed (2026-12-03)

Five skills Rayyan asked about. Each was read as untrusted content and checked the way the RePlEx Safety and Context stages would.

| Skill | What it is | Size when loaded | Licence | Safety notes | Verdict for RePlEx |
|---|---|---|---|---|---|
| [anatomy](https://github.com/wheresryan22/anatomy) | Builds detailed interactive isometric figures that explain an idea as a physical machine. Ships 5 evals. | ~33.6 KB (~8k tokens) | MIT | Local only. Gallery publishing only on request via `scripts/publish.mjs --submit` (uses `gh` and a force push to a fork branch, which our guard would block). Broad trigger ("even if they never say isometric"). A Figure takes up to an hour, a Hero 2–4 hours. | **Not a site feature.** Use it to make RePlEx's own marketing visuals. Add it to the Lab queue: it has evals, so it's a strong first test. |
| [teach](https://github.com/alexknowshtml/claude-skills/blob/main/teach/SKILL.md) | Socratic quiz on what happened in a session, item by item, with a checklist. | ~4.8 KB (~1.2k tokens) | **No licence file** (all rights reserved by default) | No network or tools. | **Yes as a concept, built ourselves.** "Understand this change" mode on the map and prompt trace, for non-technical founders. Write our own version and credit the idea. |
| [chief-of-staff](https://github.com/alirezarezvani/claude-skills/blob/main/c-level-advisor/skills/chief-of-staff/SKILL.md) | Routes founder questions to ~20 C-suite advisor skills and convenes "board meetings". | ~6.5 KB, plus a web of dependent skills (context-engine, agent-protocol, board-meeting and others) | MIT | Writes to `~/.claude/decisions/`. Installing it really means installing a suite. | **No.** It overlaps our committee skill and pulls in many skills, which is the bloat our research warns about. Good Lab content ("committee vs chief-of-staff"). |
| [marketing-psychology](https://github.com/coreyhaines31/marketingskills/blob/main/skills/marketing-psychology/SKILL.md) | Biases and persuasion principles for marketing, with an honesty check. Part of a marketing pack. | ~21.6 KB (~5.4k tokens) | MIT | No network. | **Not a feature.** Use it internally for RePlEx's own launch and report pages. Candidate for a future "founder marketing" starter setup if it passes the Lab. |
| [last30days](https://github.com/mvanhorn/last30days-skill) | Searches Reddit, X, YouTube, TikTok, Instagram, Hacker News, Polymarket and more for the last 30 days, scored by engagement. | ~31.7 KB (~8k tokens) plus Python scripts | MIT | Up to ~15 optional API keys and tokens. Asks consent before reading browser cookies (Reddit session). Scraping social platforms raises the same terms-of-service questions as Reels. | **Not embedded.** Its idea fits the research feed (what's trending to test next). Use API-based sources only, never cookie reads. Lab candidate: "does it beat plain web search for research tasks?" |

## Pattern across all five

- **RePlEx's job is to test skills, not to bundle them.** Adding every good skill as a feature turns RePlEx into a marketplace (the GPT Store failure) and loads tens of thousands of tokens of instructions (the bloat the WebDev-Skills-Bench study measured).
- **The right path for each skill:** Lab queue, then verdict card, then, if it passes, inclusion in a starter setup for the project types it helped.
- **Only one becomes a product feature:** the *teach* idea, rebuilt as "understand this change" on top of the map, because it serves RePlEx's core user (people who can't read their AI's code).

## Added to the Lab queue

anatomy (has evals), last30days (research quality), committee vs chief-of-staff (decision quality, rubric-judged), marketing-psychology (later, needs a rubric).
