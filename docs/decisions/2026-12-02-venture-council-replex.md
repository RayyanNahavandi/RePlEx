# Venture Council: RePlEx v3

Date: 2026-12-02 · Mode: full committee · Hypothesis version: v3, "independent tester for AI coding setups"

The council is a simulation. The advisors are analytical roles, not real people. Customer views are archetypes, not interviews. No customer interviews exist yet.

Research behind this record:
- `docs/research/notes.md`
- `docs/research/grill-bear-case.md`
- `docs/research/validate-bull-case.md`
- `docs/research/2026-12-02-product-research-notes.md`

## 1. Decision at a glance

| | |
|---|---|
| **Verdict** | **VALIDATE**, narrowed. Don't build the platform yet. |
| **Confidence** | Low to medium |
| **Rubric score** | 28 / 50, which is the "narrow the customer or workflow" band |
| **Why** | The pain is real and the market is moving our way. But the two things the whole idea rests on are unproven: that our Lab gives stable verdicts at a cost we can afford, and that builders will come back and pay for verdicts when Anthropic, Tessl and free registries are closing in. |
| **Committee skill as a RePlEx feature** | **Not now.** Keep it as an internal tool. Later, test it in the Lab like any other skill. |

## 2. Idea reframed

- **User:** heavy Claude Code builders. They're solo founders and indie developers paying $100 to $200 a month for AI, with several skills and plugins installed.
- **Pain:** they can't tell which of the flood of AI tips, skills and workflows actually help. Many tips are oversold, and stacking them can make the agent worse and more expensive.
- **Solution:** independent, placebo-controlled tests of tips. The verdicts are public, there's a "setup diet" that cuts what hurts, and installs are safe with undo.
- **Why now:** skills.sh has 1M skills. A web-dev benchmark shows skills often hurt. Malicious skills are spreading. "Harness engineering" is now a recognised discipline.
- **Business outcome sought:** a recurring product people pay for, with a dataset and brand that compound.

**Constraints:**
- Solo technical founder on a low budget.
- Strong on Next.js, Supabase, Stripe and Claude Code.
- No existing audience data supplied.
- Lab runs bill the founder's Claude account.

## 3. Evidence ledger

| Claim | Evidence | Type | Conf. | Falsified by |
|---|---|---|---|---|
| Builders struggle to keep up | 70% use 2–4 AI tools, 15% use 5+ (Pragmatic Engineer, second-hand). Developers saving 10+ h/week fell from 68% to 26% (Atlassian DevEx 2026, [SD Times](https://sdtimes.com/developer-experience/61556/)). | Estimate | Med | Interviews show no recent regret about a tip or skill |
| Viral tips are often oversold | Caveman mode claimed ~75% token savings, independent tests found 14–21% ([The New Stack](https://thenewstack.io/caveman-mode-token-savings/)) | Fact | Med | Our Lab finds most viral tips do what they claim |
| Adding skills often hurts | 31 web-dev skills over 1,000 tasks: pass rate −1.3 to −4.2%, tokens +72 to 394% ([arXiv 2608.23067](https://arxiv.org/abs/2608.23067)). Curated skills +16.2 pts across domains ([SkillsBench](https://arxiv.org/abs/2602.12670)). | Fact (preprints) | Med | Replications show consistent gains |
| Verdicts carry over across models and repos | Skill rankings carry over weakly across models (arXiv 2608.23067) | Fact, and it counts **against** us | Med | Our verdicts agree across Haiku and Sonnet |
| Platforms are absorbing the job | Anthropic skill-creator runs evals and blind A/B ([Claude blog](https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills)). `/insights` turns 30 days of sessions into CLAUDE.md suggestions. Plugin relevance suggestions ([docs](https://code.claude.com/docs/en/plugin-relevance)). Dependabot updates skill manifests ([GitHub](https://github.blog/changelog/2026-11-03-dependabot-version-updates-support-agent-package-manager)). | Fact | High | n/a |
| Funded players own scoring and vetting | Tessl task and repo evals ([Tessl](https://tessl.io/blog/introducing-task-evals-measure-whether-your-skills-actually-work/)). AIR raised $50M to vet skills ([SecurityWeek](https://www.securityweek.com/ai-agent-firewall-startup-air-security-emerges-from-stealth-with-50-million/)). | Fact | High | n/a |
| Individuals pay for "keeping up" | Claude Code Club claims 10.7k members at $9/mo. Several groups charge $15–400/mo ([Skool](https://www.skool.com/claudecodeclub/about)). | Company claim | Low–Med | Our paid founding tier gets under 10 buyers |
| AI consumer subscriptions churn | AI apps have 21.1% annual retention vs 30.7% for non-AI ([TechCrunch on RevenueCat](https://techcrunch.com/2026/03/10/ai-powered-apps-struggle-with-long-term-retention-new-report-shows)). Consumer wrappers churn most ([ChartMogul](https://chartmogul.com/reports/saas-retention-the-ai-churn-wave/)). | Fact | Med | Our cohort keeps 60%+ in month 2 |
| Free data plus a badge can drive developer distribution | Snyk launched a free scanner, a free vulnerability DB and a badge. It reached $100k ARR two years in. Self-serve paid conversion failed, and the money came from security leaders ([Unusual VC](https://www.unusual.vc/field-guide/how-snyk-created-developer-first-security-company/)). | Fact (secondary) | Med | n/a; it's an analogy |
| Our Lab can produce stable verdicts cheaply | Isolated Haiku probe cost ~$0.002 for a trivial prompt (our own measurement). Real task cost is unmeasured. | Hypothesis | Low | Two pilot runs disagree on most verdicts, or cost is above $10 per tip per model |

## 4. Competitive landscape

| Type | Who | Overlap | Threat |
|---|---|---|---|
| Platform bundling | Anthropic (skill-creator evals, `/insights`, plugin relevance, Claude Code Setup plugin), GitHub (Dependabot APM, Copilot memory), OpenAI (Codex skills and plugins) | Recommending, testing and updating setups for free, inside the tool | **Critical** |
| Direct-ish | Tessl (registry scores, task and repo evals, about $125M raised) | Testing whether skills work | High |
| Security vetting | AIR ($50M), Snyk/Socket audits on skills.sh | The safety check | High |
| Discovery | skills.sh (1M skills), Claude Marketplace | Finding skills | Medium |
| Repo map | Graphify (YC, 100k+ stars), DeepWiki, Augment | The memory/map idea | High |
| Substitutes | Pasting a Reel into Claude and asking it to implement. Newsletters and Skool communities ($9–100/mo). Trial and error. | "Keeping up" | High. This is the default behaviour. |
| Open source | Codebase-Memory, CodeGraph, Vid2Skill and similar tools | Pieces of the pipeline | Medium |

- **Why would someone switch?** No one else independently tests viral claims with a placebo, on realistic apps, and publishes the results.
- **Why would they stay?** Their setup history, an ongoing setup diet, and re-tests whenever a new model ships.
- **What prevents a copycat?** Only the brand and the dataset that builds up over time. The technical moat is low.
- **Wedge:** public verdicts on viral AI-coding claims, which are free and shareable, feeding a paid setup diet for heavy users.

## 5. Independent council positions

| Role | Stance | Strongest argument | Biggest risk | Evidence needed |
|---|---|---|---|---|
| Chair | Conditional | Independence is the one thing vendors can't credibly claim about their own ecosystem | Verdict noise makes "independent" mean "random" | Reproducibility of the pilot |
| Product / UX | Positive | Paste, verdict, install is a clear 10-second loop | A verdict that says "no effect" most of the time is boring | Share rate of reports |
| AI evaluation | Skeptical | Placebo controls and hidden tests are rare and credible | Small n plus model churn means verdicts expire fast | Same verdict across 2 runs and 2 models |
| Growth | Positive | Debunk content spreads on its own, and the Snyk "free DB plus badge" pattern fits | Content traffic doesn't convert to paid | Signups per report, submissions |
| Business model | Skeptical | People already pay $9 a month for "keeping up" | That's a media business, not software. Tessl and AIR own B2B. | 10+ paid founding members |
| Security | Conditional | Supply-chain fear is real and growing | Installing anything makes us a target | A safety scan that catches known-bad samples |
| Graveyard | Skeptical | Matches "feature, not company" and "platform bundles it" patterns | Anthropic ships "recommended setup changes" | Watch Claude Code release notes |
| Customer, enthusiast | Positive | "Finally, someone tells me what's real" | Reads, never pays | Pays $9 |
| Customer, skeptical practitioner | Skeptical | "Anthropic's skill-creator already A/B tests my skills" | Our tests don't match their repo | Asks for a test on their own repo |
| Customer, budget owner (team lead) | Conditional | Wants an approved, tested setup for the team | Will buy from Tessl or AIR | A team asks for a shared catalogue |

## 6. Debate

**Bull case.**
- AI-coding users are a huge, fast-growing, high-spend group. Claude Code passed a $2.5B run rate, and coding platforms show revenue retention above 100% in the a16z data.
- The ecosystem is flooded and quality is unknown: 1M skills, malicious ones spreading, and research showing many skills hurt.
- Nobody independently and publicly tests viral claims with a placebo. Debunks spread for free.
- The Snyk path worked: free data and a badge build trust with developers, and money follows from teams and licensing.
- Every model release ages people's setups, which creates recurring work.

**Bear case.**
- The vendor is the authority on best practice and ships free tooling on day one. Skill-creator A/B tests, `/insights` and plugin relevance already cover most of the "setup diet" for Claude users.
- Tessl and AIR are funded and selling to the actual budget owners.
- Verdicts don't carry over well across models or repos, so a public verdict may not hold for your project.
- Individuals churn fast on AI subscriptions, and "keeping up" money goes to communities, not tools.
- A solo founder with an 8-feature vision is a scope-creep failure pattern.

**Cross-examination.**
- *Bull to bear:* "Anthropic tests your skills, not other people's viral claims. And it can't be the neutral referee of its own ecosystem." The bear concedes the neutrality point. It holds that most users never need a referee, they just try things.
- *Bear to bull:* "If verdicts don't carry over, the public report is entertainment, not guidance." The bull's answer is to test per project type and per model, label it, and offer a paid test on your own repo. The bear's reply is that per-repo testing is exactly Tessl's repo evals and Anthropic's skill-creator.
- **Unresolved.** Is the product a media business (verdicts and community) or a software business (setup diet, team catalogues)? Only demand tests can answer that, so the council didn't force consensus.

## 7. Customer evidence plan

**Narrowest ICP:** solo builders who use Claude Code daily, pay for Max, have 3+ skills or plugins or MCP servers installed, and post or comment about AI workflows on X, Reddit (r/ClaudeAI, r/ClaudeCode), Instagram or Skool communities.

**Interview questions** (don't mention RePlEx until the end):
1. Walk me through the last time you tried a new AI tip, skill or workflow. Where did you find it?
2. What happened after you added it? How did you know if it helped?
3. Have you removed anything from your setup in the last month? Why?
4. What does your setup load today? Can you show me your `.claude` folder or CLAUDE.md?
5. How much time each week goes into tuning your AI setup? What would you rather do?
6. What do you pay for to keep up (courses, communities, newsletters)? Who pays?
7. Ever installed something that broke things or worried you security-wise? What happened?

**Outreach draft** (Rayyan's voice, not sent):
> Hey, saw your comment on [post]. I'm researching how people decide which Claude Code tips and skills are actually worth keeping. Not selling anything. Would you do a 15 min call this week and show me your setup? Happy to share what I'm finding from testing viral tips.

## 8. Smallest falsifiable experiments

There are two gates, in this order. Gate A comes first because a noisy Lab makes Gate B pointless.

**Gate A: can the Lab produce stable verdicts?** This is the riskiest technical assumption.
- **Test:** run the 5-tip pilot on Haiku twice, independently, with 11 tasks (3 traps), 8 conditions and 2 repeats each.
- **Cost:** cap $30, and stop when it's hit. About 2 weeks of build: Lab tickets T1–T11.
- **Pass:** at least 4 of 5 tips get the same verdict category in both runs, real per-run cost is measured, and per-tip cost is under $10 on Haiku.
- **Fail:** 2 or fewer of 5 agree. That means the verdicts are noise at an affordable n.
- **Proves:** that our method gives repeatable results on our fixture.
- **Doesn't prove:** that results hold on users' repos or other models.

**Gate B: do builders care and pay?** This is the riskiest business assumption.
- **Test:** publish 2–3 Gate A verdicts as public reports, plus a waitlist page offering "founding member $9/mo: priority tests of your tips plus a setup diet on your repo".
- **Where:** r/ClaudeAI, X, the Instagram tip-Reel comment sections, Claude Code Skool groups.
- **Parallel:** 10 interviews.
- **Duration:** 3 weeks.
- **What's manual:** setup diets are done by hand (concierge).

## 9. Economics and defensibility

| Area | Assessment |
|---|---|
| **Buyer** | Individual heavy users at first. The champion is the same person. The team budget owner comes later. |
| **Pricing** | Free reports. $9–15/mo for individuals (anchored on Skool groups). A team catalogue later. Licensing the verdict dataset to registries or platforms is a long-shot (the Snyk DB path). |
| **Variable costs** | Lab runs. Real cost per run is unmeasured (estimate: cents on Haiku, more on Sonnet or Opus). Cross-model testing multiplies cost. |
| **Distribution** | Content and debunks, plus Claude Code plugin installs. Plausible, but unproven. |
| **Retention** | Weekly new verdicts plus model-release re-tests give a reason to return. Consumer AI churn is the base rate to beat. |
| **Defensibility** | Independence (no paid placement), the dataset, and speed. Weak but real. |
| **Liability** | Never claim "safe". Show what was checked. Installs are always the user's decision and a git commit. |
| **Founder fit** | Strong for building and testing. Content and community are new skills. |

### Rubric (1–5)

| Dimension | Score | Why |
|---|---|---|
| Pain / urgency | 3 | Recurring inconvenience, rarely costly per incident |
| Frequency | 3 | New tips weekly, setup changes monthly |
| Buyer clarity | 2 | Individual or team is unclear |
| Willingness to pay | 2 | Only adjacent spend (communities) |
| Differentiation | 3 | Placebo-controlled public verdicts, copyable |
| Distribution | 3 | Plausible content loop |
| Retention | 2 | AI consumer churn base rate |
| Unit economics | 3 | Unknown but plausible |
| Feasibility | 3 | Buildable, verdict stability unknown |
| Timing | 4 | Skill explosion, attacks, harness engineering |
| **Total** | **28** | Narrow-the-customer band. No fatal score, but buyer and WTP are the weak points. |

## 10. Investment decision

**VALIDATE, narrowed to:** Lab runner, public verdicts, and a concierge setup diet for heavy Claude Code users.

- **Strongest counterargument:** Anthropic's skill-creator and `/insights` already give users a free, personal version of this.
- **What must be true:**
  - Verdicts are reproducible.
  - Builders act on public verdicts.
  - Some will pay for priority testing or a setup diet before Anthropic ships the same thing.
- **GO** to building the real app (paste flow, reports, setup diet automation) if both of these hold:
  - **Gate A** passes.
  - **Gate B** reaches either 300+ waitlist signups or 50+ tip submissions, **and** 10+ paid founding members, **and** at least 5 of 10 interviewees describe regretting or removing a tip in the last month.
- **PIVOT** if any of these holds:
  - People read and share but don't pay. Become a media and community product, a newsletter plus community with verdicts as content.
  - Teams ask for approved setups. Move to a B2B "tested setup catalogue" for agencies and teams.
  - Gate A fails but interviews are strong. Run the setup diet on the user's own repo only, with no public verdicts.
- **KILL** RePlEx v3 as a company if any of these holds:
  - Gate A fails **and** Gate B gets under 100 signups and under 10 submissions.
  - Anthropic ships cross-ecosystem "recommended setup changes" with public evidence before Gate B ends.

## 11. Next actions

| # | Action | Owner | When |
|---|---|---|---|
| 1 | Build Lab tickets T1–T11 test-first, then run Gate A twice on Haiku under a $30 cap | Claude | Weeks 1–2 |
| 2 | Run 10 interviews with heavy Claude Code users, using the plan above | Rayyan | Weeks 1–2 |
| 3 | Publish 2–3 verdict reports and the $9 founding-member waitlist (needs Gate A) | Rayyan + Claude | Week 3 |

**Don't build yet:**
- the full web app or backend
- the research-feed scraper
- the repo knowledge graph
- the install companion
- multi-tool support
- the committee feature

## 12. Should the committee skill be a RePlEx feature?

**Decision: not now.** Keep using it for RePlEx's own decisions. Revisit after Gate B.

Why:
1. **Different job and buyer.** "Is my business idea good?" is a founder's occasional question. RePlEx serves a builder's weekly question: "is this tip worth adding?" Mixing them blurs the positioning.
2. **The market is crowded and low-trust.** ValidatorAI, IdeaProof, DimeADozen, IdeaBuddy and Preuve all exist. They mostly review themselves, and no independent accuracy benchmark exists.
3. **It can't be tested with hidden tests.** There's no ground truth for "good idea", and historical cases are contaminated because models know the outcomes. That clashes with RePlEx's own "tested or it doesn't ship" rule.

**The angle that does fit:** RePlEx should **test** idea validators, not **be** one. "We ran 5 AI idea validators and our committee skill on 10 startups with known outcomes, and here's how they did." That's on-brand content, and it shows the method is honest.

**Notes from this test run of the skill** (it loaded and ran end to end):
- **Strengths:** it forces an evidence ledger, separates facts from estimates, refuses an automatic GO, and asks for measurable thresholds.
- **Trigger is broad.** "business model … major founder decision" may fire on everyday questions. Consider narrowing the description to explicit invocations and idea reviews.
- **It's long.** SKILL.md is about 13 KB, roughly 3k tokens, loaded each time it triggers. A one-page "quick mode" by default, with the full committee on request, would cut cost. That's in line with the "short focused skills beat long ones" finding.
- **There's no default decision-log path.** Suggest `docs/decisions/`, which this record now uses.

## Predictions (for the next decision review)

These are the Chair's predictions, recorded so we can check calibration later.
- **Gate A:** 3 of 5 tips stable across runs, a partial pass. At least one viral tip shows "no effect" or "hurts" at n=2 repeats.
- **Gate B:** 100–300 signups, 5–15 paid founding members. Interviews show regret about tips, but most people say "I just try it and see."
- **Most likely next decision:** PIVOT toward verdicts as content plus a community tier, with a concierge setup diet as the paid upsell.

**Review date:** 2026-12-23, after Gate A and the first week of Gate B.
