---
tags: [replex, research]
updated: 2026-12-11
---

# Source link check, 2026-12-08

The prototype's Sources of truth view says "These links are real." This checks that. It covers the two hard-coded lists in `prototype/index.html`: the sources list (lines 740–747, 8 entries) and `NEWS` (lines 1470–1498, 7 entries). That's 15 entries and 13 unique URLs. The prototype wasn't edited.

Back to the [docs hub](../README.md).

## How it was checked

- This session's network blocks most of these hosts (arxiv.org, github.blog, thenewstack.io, martinfowler.com, tessl.io, snyk.io, trychroma.com). Only the claude.com and code.claude.com pages could be fetched and read in full.
- For the blocked ones I used web search. That confirms the page is indexed under that URL and gives summaries of what it says, but it isn't a full read. Those rows say "search only".
- Fetched pages were treated as data, not instructions.

Status key:
- **Verified**: page exists and supports the note.
- **Verified (search only)**: exists and the main claim matches search summaries. Not read in full.
- **Partly wrong**: page exists but part of our note is wrong or unsupported.
- **Wrong claim**: page exists but says something different.
- **Unverified**: page exists, but the specific numbers couldn't be checked.
- **Broken**: not found. None were.

## Sources list (line 740)

| # | Entry | URL | Status | What the page actually says |
|---|---|---|---|---|
| S1 | Signal or Noise? Agent skills in web development (arXiv 2608.23067) | arxiv.org/abs/2608.23067 | Unverified | Exists. Real title "Signal or Noise? A Benchmark Study of Agent Skills in Web Development" (Yang and Fan, Baidu). 31 public skills, 50 Web-Bench projects, 1,000 tasks, prompt-length control all match. Our numbers (pass rate −1.3 to −4.2%, tokens +72 to +394%, "don't" rules beat examples) weren't in the search summaries. Needs a full read. |
| S2 | SkillsBench (arXiv 2602.12670) | arxiv.org/abs/2602.12670 | Verified (search only) | Curated skills raise pass rate about 16 points on average. Self-generated skills show no benefit (about −1.3). The NeurIPS version says 16.4, arXiv v1 says 16.2. Fine as written. |
| S3 | Codebase-Memory (arXiv 2603.27277) | arxiv.org/abs/2603.27277 | Verified (search only) | About 10x fewer tokens and 2.1x fewer tool calls, with 83% answer quality vs 92% for file exploration. Matches "far fewer tokens, lower answer quality". |
| S4 | Plugin relevance: suggest plugins from project signals | code.claude.com/docs/en/plugin-relevance | Partly wrong | Exists, but the page title is "Recommend plugins for your org". Signals include the working directory, files read, commands run, hosts and manifest dependencies, so "based on files" is incomplete. "Never auto-installs" is right: "Claude Code never installs the plugin automatically." Fix the title. |
| S5 | Automate security reviews with Claude Code | anthropic.com/news/automate-security-reviews-with-claude-code | Verified | Redirects to claude.com/blog/automate-security-reviews-with-claude-code. Aug 6, 2025. Covers `/security-review` and a GitHub Action. Update the URL to the claude.com one. |
| S6 | Harness engineering for coding agent users | martinfowler.com/articles/harness-engineering.html | Verified (search only) | Exists. Guides (before the agent acts) and sensors (after) is the core idea. Written by Birgitta Böckeler on martinfowler.com, so "where: Martin Fowler" should say the site, or credit her. Apr 2026 date not confirmed. |
| S7 | Task evals: measure whether your skills work (Tessl) | tessl.io/blog/introducing-task-evals-measure-whether-your-skills-actually-work/ | Verified (search only) | Runs each scenario with and without the skill and shows both scores. Feb 2026 date not confirmed. |
| S8 | Caveman mode token savings, tested (The New Stack) | thenewstack.io/caveman-mode-token-savings/ | **Wrong claim** | The advertised figure is about **65%**, not 75%. The article reports JetBrains measured about **8.5%** output-token savings (forced on, so a ceiling), not 14–21%. No quality damage. Verdict quoted: "safe, honest about style, oversold on savings." Dated July 2026, and it's JetBrains' test reported by a journalist, not a journalist's own test. |

## NEWS list (line 1470)

| # | Entry | URL | Status | What the page actually says |
|---|---|---|---|---|
| N1 | AI-Generated Smells (arXiv 2605.02741) | arxiv.org/html/2605.02741v1 | Verified (search only) | Real title "AI-Generated Smells: An Analysis of Code and Architecture in LLM- and Agent-Driven Development" (Zhu, Tsantalis, Rigby, May 4, 2026). "Modular Mirage" is right: file-level separation without real cohesion, tied to scattered functionality and unstable dependencies. It also finds more capable models write more bloated, coupled code. "Long methods" as a named smell wasn't confirmed. |
| N2 | Context rot (Chroma) | research.trychroma.com/context-rot | Verified (search only) | July 2025 report, 18 models, reliability drops as input grows. Open replication kit at github.com/chroma-core/context-rot. The canonical page now looks like trychroma.com/research/context-rot, so check the old URL still redirects. |
| N3 | Adding a web-dev skill often made agents worse (arXiv 2608.23067) | arxiv.org/abs/2608.23067 | Unverified | Same paper as S1. The setup matches. "Pass rate dropped slightly", "tokens rose 72–394%" and "short don't rules did better" weren't confirmed. |
| N4 | Anthropic's skill-creator now runs evals and A/B tests | claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills | Partly wrong | Exists, Mar 3, 2026. Real title "Improving skill-creator: Test, measure, and refine Agent Skills". Evals, benchmarks and skill vs no-skill comparisons are all there. "Official, Apache-licensed scripts" isn't on the page. Drop that pro or source it from the repo's license. |
| N5 | Skill scanners can give false confidence (Snyk) | snyk.io/blog/skill-scanner-false-security/ | Partly wrong | Exists, Feb 11, 2026. Pattern-based scanners miss natural-language attacks. Their example is a scanner (SkillGuard) that was itself flagged as malicious. "Three lines of markdown were enough to steal SSH keys" wasn't found. Needs a full read or removal. |
| N6 | Dependabot now updates agent skills (GitHub) | github.blog/changelog/2026-11-03-dependabot-version-updates-support-agent-package-manager | Verified (search only) | Dependabot version updates support Agent Package Manager, bumping git dependencies in `apm.yml` and the lockfile. Version updates only, not security updates. Note a second copy exists at a 2026-11-04 URL. |
| N7 | "Caveman mode" token savings, tested (The New Stack) | thenewstack.io/caveman-mode-token-savings/ | **Wrong claim** | Same as S8. Claimed about 65%, measured about 8.5%. "Journalist test" should be "JetBrains test, reported by The New Stack". |

## Tip card links (outside the two lists)

The tip cards are marked as examples, so these weren't in scope, but they were checked on the way.

| Link | Status | Note |
|---|---|---|
| code.claude.com/docs/en/memory | Verified | "How Claude remembers your project". Covers CLAUDE.md and says "Run `/init` to generate a starting CLAUDE.md". |
| github.com/DietrichGebert/ponytail | Verified | Real repo, MIT. Its own benchmark says −53% code, not −54%. The "JetBrains measured −15%" line on the card is unchecked. |
| github.com/mattpocock/skills | Verified | Real repo, MIT, has a TDD skill (red-green-refactor). |
| amitkoth.com/claude-cheat-codes-tested | Verified (search only) | An independent test of viral "Claude codes". Finds they do nothing. |
| The caveman tip card | Wrong claim | Says ~75%. Same fix as S8. |

## Summary

- 15 entries, 13 unique URLs. **None broken.**
- **Wrong claim (2 entries, one URL):** the caveman article (S8, N7). It's 65% claimed and 8.5% measured, not 75% and 14–21%.
- **Partly wrong (3):** S4 plugin-relevance title, N4 "Apache-licensed", N5 "three lines steal SSH keys".
- **Unverified numbers (2 entries, one paper):** S1 and N3 on arXiv 2608.23067. Needs a full read before we quote those numbers.
- **Small fixes:** S5 URL now redirects to claude.com. S6 author is Birgitta Böckeler.
- Everything else matches, but 8 of the rows rest on search summaries, not a full read. A session with arxiv.org and the blog hosts allowed could close that gap.

"These links are real" is true. "These notes are right" isn't yet. Fixing the prototype is parked with the sources registry (see [Open questions](../OPEN-QUESTIONS.md)).

## Follow-up, 2026-12-11

Each finding got its own small PR against `prototype/index.html`. All seven were merged on 2026-12-11.

| Finding | Rows | Fix | PR | Status |
|---|---|---|---|---|
| Caveman numbers wrong | S8, N7, caveman tip card | 65% claimed, about 8.5% measured by JetBrains | [#1](https://github.com/RayyanNahavandi/replex/pull/1) | Merged |
| arXiv numbers unverified | S1, N3 | Paper read in full. Pass rate drop is 1.3 to 4.2 points, not percent. Tokens and "don't" rules were right. N3 needed no change | [#2](https://github.com/RayyanNahavandi/replex/pull/2) | Merged |
| Plugin docs title | S4 | Real title "Recommend plugins for your org", fuller list of signals | [#3](https://github.com/RayyanNahavandi/replex/pull/3) | Merged |
| Security review URL redirects | S5 | Link straight to claude.com/resources/articles, where both the old anthropic.com and claude.com/blog URLs now redirect | [#4](https://github.com/RayyanNahavandi/replex/pull/4) | Merged |
| Harness engineering author | S6 | Credit Birgitta Böckeler on martinfowler.com. Apr 2026 date confirmed | [#5](https://github.com/RayyanNahavandi/replex/pull/5) | Merged |
| "Apache-licensed" unsupported | N4 | Dropped the pro | [#6](https://github.com/RayyanNahavandi/replex/pull/6) | Merged |
| "Three lines steal SSH keys" not in source | N5 | Replaced with what the post shows (reworded `c${u}rl`, a scanner flagged as malware) | [#7](https://github.com/RayyanNahavandi/replex/pull/7) | Merged |

PRs #2 to #7 were checked only by parsing the page script, not in a browser.

Still open, no PR:
- **N2 Chroma URL.** Check research.trychroma.com/context-rot still redirects, or move to trychroma.com/research/context-rot.
- **S7 Tessl date.** Feb 2026 is still unconfirmed.
- **Search only rows.** S2, S3, S7, N1, N2 and N6 still rest on search summaries, not a full read.
- **Ponytail tip card.** The repo says −53%, the card says −54%. The "JetBrains measured −15%" line is unchecked. Tip cards are examples, so this is low priority.
- **N6 duplicate.** A second copy of the changelog exists at a 2026-11-04 URL. No change needed.

The full Sources of truth registry and build script stay parked (see [Open questions](../OPEN-QUESTIONS.md)).
