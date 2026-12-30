# RePlEx: The Bull Case (validation research)

*Prepared 2026-12-01. Role: optimistic but rigorous venture analyst.*
*Labels: **[Fact]** = sourced (URL given), **[Estimate]** = a third-party or my own estimate, **[Analysis]** = my judgment.*
*Method note: these findings come from web search results. Many primary pages (arxiv.org, techcrunch.com, tessl.io, dev.to, github.blog, HN mirrors) could not be fetched directly from this session, so some facts rely on search-result excerpts of those pages. Where only secondary coverage was available, I say so.*

---

## 0. Bottom line

**[Analysis]** The idea has a real, evidence-backed core. That core is **not** "Dependabot for your AI setup". On 3 Nov 2026 GitHub shipped literal Dependabot version updates for agent skills via Microsoft's APM, so that framing is now taken and is also the less valuable part. The core is **"Consumer Reports / Wirecutter for AI coding tips, with a safe one-click install."** The strongest evidence lines up behind three claims:

1. **Skills and harness changes measurably matter, but unevenly. Some help a lot, many do nothing, some hurt.** That makes *independent testing* valuable, not just distribution.
2. **The volume of tips, skills and releases has outrun anyone's ability to evaluate them.** Examples: 1M skills and roughly 280M installs on skills.sh in seven months, and about 4–8 Claude Code releases a week. Viral tips are often oversold or fake.
3. **Trust and safety are now a funded category.** AIR raised $50M to vet agent skills, Gartner tells enterprises to A/B test skills, and malicious skills have been found by the hundreds.

**Scope addition: knowledge graph / project memory (section 7b).** Demand is real: limit pain, DeepWiki's scale, funded context engines, and non-technical builders lost in their own apps. But the space is crowded, agent-side evidence is mixed (10x fewer tokens but lower answer quality; LLM-generated context files can hurt), and map-only products have struggled to monetise (CodeSee). So build it as **infrastructure for personalised verdicts plus a free plain-English hook**, not as a headline paid product.

The best first customer is the **heavy Claude Code solo builder or indie developer**: someone who already pays $100–200/mo for Claude Max, follows AI-tip content and installs skills. The founder is one of them. The best long-term money is **small teams and agencies that want an approved, tested skill catalogue**. Enterprise is validated, but funded competitors (Tessl, AIR) are already there.

---

## 1. Top 10 reasons it could work (ranked by strength of evidence)

| # | Reason | Evidence strength |
|---|---|---|
| 1 | The market under it is huge and growing extremely fast | Strong |
| 2 | The skills ecosystem has exploded, and quality is wildly uneven | Strong |
| 3 | Tested, curated skills help, but the effect varies and can be negative, so testing is the product | Strong (peer-reviewed-track research) |
| 4 | Skill bloat measurably hurts, so "retire/replace" is a real feature, not a nicety | Strong (multiple 2026 papers) |
| 5 | Security incidents have created a funded "trust layer" category | Strong |
| 6 | Authorities now recommend exactly the RePlEx loop (A/B test, promote, govern) | Strong (Gartner, Thoughtworks, Google, Fowler) |
| 7 | Best practices change constantly (release cadence) | Medium–Strong |
| 8 | Viral AI tips are often oversold or fake, so a "real or hype?" verdict has value | Medium |
| 9 | Proven willingness to pay $9–15/mo in this exact audience (communities, newsletters, prosumer tools) | Medium |
| 10 | Content-led distribution fits the founder and the audience | Medium–Weak (mostly analogy) |

Details and sources for each follow.

### 1. Huge, fast-growing base of AI-coding-agent users
- **[Fact]** Claude Code passed **$2.5B annualized run-rate revenue in Feb 2026**, after hitting $1B in its first ~6 months ([Bloomberg](https://www.bloomberg.com/news/articles/2026-02-20/the-surprise-hit-that-made-anthropic-into-an-ai-juggernaut-mlve4nc2)). Anthropic said Claude Code weekly active users **doubled between 1 Jan and Feb 2026** ([Simon Willison summary](https://simonwillison.net/2026/Feb/12/anthropic/)).
- **[Estimate]** A third-party analysis puts Claude Code near **$8B run-rate by May 2026** ([FourWeekMBA](https://fourweekmba.com/ai-claude-code-run-rate-agentic-layer/)). Anthropic overall was reported at **~$47B run-rate in May 2026** ([OfficeChai](https://officechai.com/ai/anthropic-says-its-revenue-run-rate-has-now-touched-47-billion/)).
- **[Fact]** OpenAI Codex: **3M weekly users (8 Apr 2026)** ([Business Today](https://www.businesstoday.in/amp/technology/story/openai-codex-celebrates-3-million-weekly-users-ceo-sam-altman-resets-usage-limits-524717-2026-04-08)), then **5M+ WAU by 2 Jun 2026** ([OpenAI](https://openai.com/index/codex-for-knowledge-work), [Axios](https://axios.com/2026/06/02/openai-codex-knowledge-workers)), then **8M across Codex + ChatGPT Work in July** ([The New Stack](https://thenewstack.io/gpt-5-6-codex-user-surge/)).
- **[Fact/Estimate]** Cursor reached ~$2B ARR in Feb 2026 and was reportedly valued at ~$50B in April 2026 ([The Next Web](https://thenextweb.com/news/cursor-anysphere-2-billion-funding-50-billion-valuation-ai-coding)). A claimed 1M+ DAU in May 2026 is secondary-sourced ([Quash](https://quashbugs.com/blog/cursor-ai-statistics-users-growth-funding)).
- **[Fact]** Stack Overflow 2026 survey (30k+ respondents): **65.9% use coding assistants or agents** and **26.2% use automated agent workflows** ([IT Brief](https://itbrief.com.au/story/stack-overflow-survey-shows-developers-trust-ai-with-caveats)).
- **[Fact]** Lovable hit **$500M annualized revenue (June 2026)** ([TechCrunch](https://techcrunch.com/2026/06/09/lovable-says-it-has-hit-500m-in-annualized-revenue-with-1-million-new-projects-a-week/)). It self-reports that ~80% of builders are non-technical (weakly sourced, [secondary](https://goodfest.westfield.com/2026/06/5-surprising-things-we-just-learned-about-the-people-who-use-lovable/)).
- **[Analysis]** Even a 0.1% paid penetration of the ~10M+ weekly users of Claude Code and Codex combined is ~10k subscribers, or ~$1.2–2.4M ARR at $10–20/mo. That would be a good solo-founder business. The TAM is not the risk. Product differentiation and platform risk are.

### 2. The skills ecosystem has exploded, and nobody can evaluate it all
- **[Fact]** Vercel's *State of Agent Skills* (Sept 2026): skills.sh reached **1 million skills and nearly 280 million installs in seven months**, with software engineering the largest category at 18% ([Vercel](https://vercel.com/blog/state-of-agent-skills); figures are self-reported by Vercel). One skill (agent-browser) passed **612,890 installs** by 2 Aug ([DEV](https://dev.to/skillselion/vercels-agent-browser-just-crossed-600k-installs-the-fastest-accelerating-skill-in-the-claude-4k48)).
- **[Fact]** `mattpocock/skills` was created 3 Feb 2026. On 17 Sept 2026 Gergely Orosz noted it had **more GitHub stars than React** ([Digg summary](https://digg.com/ai/abhyj57e)). Trendshift lists ~**308.7k stars** ([Trendshift](https://trendshift.io/repositories/21589)). *Update to prior context:* the "~160k" figure was an older snapshot ([DEV review](https://dev.to/yimtheppariyapol/mattpocockskills-review-a-real-engineers-claude-160k-stars-4d3f)).
- **[Fact]** `obra/superpowers`: ~57.5k stars (Feb) to ~224.7k (Jun 2026) ([Ry Walker](https://rywalker.com/research/superpowers-skills-framework)), and ~298k by Oct 2026 ([Kunal Ganglani](https://www.kunalganglani.com/blog/superpowers-agentic-skills-framework.md)). It is listed in Anthropic's official marketplace.
- **[Fact]** `everything-claude-code` reached **163k stars by Apr 2026** ([Augment Code](https://www.augmentcode.com/learn/everything-claude-code-hits-163k-stars)), though one review notes its discussion activity is thin relative to its stars ([Medium](https://medium.com/@tentenco/everything-claude-code-inside-the-82k-star-agent-harness-thats-dividing-the-developer-community-4fe54feccbc1)).
- **[Fact]** Anthropic's **Claude Marketplace launched 23 Sept 2026 with 2,000+ connectors and plugins** ([BleepingComputer](https://www.bleepingcomputer.com/news/artificial-intelligence/anthropic-turns-claude-into-an-ai-marketplace-with-2-000-plus-plugins-and-connectors/)). The Claude Code `claude-plugins-official` list had **314 plugins on 28 Sept 2026** ([Developers Digest](https://www.developersdigest.tech/blog/best-claude-code-skills-2026)). *Correction to prior context:* "222+ plugins" undercounts. The broader marketplace launched with 2,000+.
- **[Fact]** SKILL.md is cross-vendor. Codex "builds on the open agent skills standard" ([OpenAI Codex docs](https://developers.openai.com/codex/skills)), and Cursor reads `.claude/skills` and `.codex/skills` ([Digital Applied](https://www.digitalapplied.com/blog/codex-cli-cross-harness-skill-portability-lock-in)). AGENTS.md was adopted by 60k+ projects at the Linux Foundation AAIF launch ([Linux Foundation](https://linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation)).
- **[Analysis]** Star counts are a noisy proxy, because viral stars are not the same as usage. Still, three of the most-starred repos on GitHub in 2026 are *personal AI setups*. That shows mass demand for "copy someone else's good setup", which is exactly the behaviour RePlEx wants to make safe and personal.

### 3. Curated, tested skills help, but unevenly. Testing *is* the product.
- **[Fact]** SkillsBench (arXiv 2602.12670; NeurIPS 2026 poster): curated skills raise average pass rate **+16.2pp (v1; +16.4pp in the NeurIPS version)**. Self-generated skills give negligible or negative benefit, focused 2–3-module skills beat comprehensive docs, and small models with skills can match larger models without them ([arXiv](https://arxiv.org/abs/2602.12670), [NeurIPS](https://neurips.cc/virtual/2026/poster/139353)).
- **[Fact] Important nuance:** gains range from **+4.5pp in software engineering** to +51.9pp in healthcare, and **16 of 84 tasks got worse** with skills (18/84 in the NeurIPS version) ([arXiv v1 html](https://arxiv.org/html/2602.12670v1)).
- **[Fact]** Harness-only changes move results a lot. LangChain's deepagents-cli went **52.8 → 66.5 on Terminal Bench 2.0 by changing only the harness**, with the model fixed ([LangChain](https://langchain.com/blog/improving-deep-agents-with-harness-engineering)). Gartner's 17 Jun 2026 *Checklist for Harness Engineering for AI Coding Agents* abstract says the harness shapes AI code quality **more than model choice** (abstract only; doc URL not pinned in results).
- **[Fact]** Google Cloud (Nov 2026): agents **often never load a skill**, because routing relies on the frontmatter name and description. Single runs are not real evaluation ([Google Cloud](https://cloud.google.com/blog/topics/developers-practitioners/evaluate-agent-skills-before-they-bloat-your-context-window)). Google requires each internal skill to ship eval suites that compare **with vs without the skill** ([Google Cloud](https://cloud.google.com/blog/topics/developers-practitioners/behind-the-scenes-how-we-build-test-and-scale-google-agent-skills)).
- **[Analysis]** This is the single best argument for RePlEx's "Tested vs current setup and placebo" stage. If every skill helped, a directory would be enough. Effects are heterogeneous and sometimes negative, especially in software engineering, where the average lift is smallest. So "does this help *my kind* of project?" is a question with real informational value, and almost nobody answers it for individuals today.

### 4. Bloat hurts, so retire/replace is a real job to be done
- **[Fact]** "More Skills, Worse Agents?" (arXiv 2605.24050): pass rates fall monotonically as the library grows, **by up to 21% at a 202-skill library**, through "skill shadowing" plus context overhead ([arXiv](https://arxiv.org/html/2605.24050)).
- **[Fact]** Selection accuracy stays **>90% at ≤20 skills and falls to ~20% at 200 skills** in one controlled sweep ([arXiv 2601.04748](https://arxiv.org/pdf/2601.04748)).
- **[Fact]** In an Ask HN thread on managing skills, one commenter notes "many people have 100s installed from marketplaces and plugins". Another runs an agent **biweekly to check skills against docs for drift** ([HN mirror](https://hn.svelte.dev/item/49589914)).
- **[Fact]** A June study of 100 popular repos found context bloat in **42%** of agent files, as summarised by Addy Osmani, who recommends scheduled audits ([Addy Osmani](https://addyosmani.com/blog/audit-your-agent-files/)). "Every model release quietly ages your skills and CLAUDE.md" is now a recognised theme ([DEV](https://dev.to/rizzdev/every-model-release-quietly-ages-your-skills-and-claudemd-22lf), [MindStudio](https://www.mindstudio.ai/blog/context-rot-claude-code-skills-bloated-files)).
- **[Analysis]** "Your setup got worse and you didn't notice" is a strong, measurable, recurring pain. That is the subscription justification: the value is ongoing, not one-off.

### 5. Security incidents have created a funded trust-layer category
- **[Fact]** 157 confirmed malicious skills (632 vulnerabilities) among 98,380 community skills; one actor accounts for 54.1% of cases via brand impersonation ([arXiv 2602.06547](https://arxiv.org/abs/2602.06547)).
- **[Fact]** Snyk ToxicSkills: **13.4% (534/3,984) of skills have a critical issue**, 36.8% have some issue, and 76 malicious payloads were confirmed ([Snyk](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/)).
- **[Fact]** ClawHavoc: **341 of 2,857** ClawHub skills were malicious (AMOS stealer via fake "prerequisite" installs). Later scans found **824 malicious among 10,700+** ([The Hacker News](https://thehackernews.com/2026/02/researchers-find-341-malicious-clawhub.html), [Unit 42](https://unit42.paloaltonetworks.com/openclaw-ai-supply-chain-risk/)).
- **[Fact]** **AIR raised $50M** across two seed rounds (Sequoia, Greenoaks) to discover and vet the skills, plugins and MCP servers agents use ([TechCrunch](https://techcrunch.com/2026/09/01/air-raises-50m-to-help-companies-vet-the-skills-and-add-ons-ai-agents-use/), [PYMNTS](https://www.pymnts.com/news/investment-tracker/2026/ai-agent-security-startup-air-raises-50-million-to-guard-enterprise-supply-chains/)).
- **[Fact]** CIO.com: at one retailer developers installed **23 MCP servers in a quarter, and security had approved none** ([CIO](https://www.cio.com/article/4245820/claude-code-codex-and-cursor-have-become-part-of-your-software-supply-chain-without-approval.html)).
- **[Analysis]** Investors are paying for "vet what agents install" at the enterprise level. For individuals, the equivalent is "I pasted a link from a Reel. Is it safe to let my agent run it?", and that remains unserved.

### 6. Industry authorities now recommend the RePlEx loop
- **[Fact]** Gartner, *How to Govern and Scale AI Coding Agent Skills* (29 Sept 2026): skills "spread informally without governance". Leaders should **A/B test skills and promote those with proven value through progressively governed tiers** ([Gartner abstract](https://www.gartner.com/en/documents/8427013)). A 24 Jun 2026 note advises a **governed internal marketplace** of skills and plug-ins (abstract only).
- **[Fact]** Thoughtworks Radar Vol. 35 (Nov 2026) lists **"harness quality evaluation"** (Assess) and **"self-improving harness"** (Trial). It frames the harness as an engineered system that needs evaluation, security and maintenance ([Radar PDF](https://www.thoughtworks.com/content/dam/thoughtworks/documents/radar/2026/11/tr_technology_radar_vol_35_en.pdf), [Self-improving harness](https://www.thoughtworks.com/radar/techniques/self-improving-harness), [Enterprise harness](https://www.thoughtworks.com/de/radar/techniques/enterprise-harness)).
- **[Fact]** Martin Fowler's site, *Harness engineering for coding agent users* (Birgitta Böckeler, 2 Apr 2026), describes a user-controlled harness layer of "guides" and "sensors" ([martinfowler.com](https://martinfowler.com/articles/harness-engineering.html)). LangChain's *Better-Harness* is a recipe for hill-climbing harnesses with evals ([LangChain](https://blog.langchain.com/better-harness-a-recipe-for-harness-hill-climbing-with-evals)). Google's developer blog has *The Anatomy of Harness Engineering* (9 Sept 2026) ([Google Developers](https://developers.googleblog.com/en/the-anatomy-of-harness-engineering-how-to-evaluate-iterate-and-guard-ai-coding-agents/)).
- **[Analysis]** RePlEx's pipeline (Found → Understood → Safety → Built → Tested → Installed, with undo) is essentially Gartner's recommendation packaged for individuals. That means the "should this exist" question is settled. The open question is who delivers it to which buyer.

### 7. Best practices change constantly
- **[Fact]** Claude Code shipped **17 releases in 30 days** in March 2026 ([DEV](https://dev.to/ji_ai/17-claude-code-releases-in-30-days-everything-that-changed-1ec8)). Anthropic publishes weekly "What's new" digests ([Claude Code docs](https://code.claude.com/docs/en/whats-new)). By my own count from version ranges, that is roughly 4–8 releases a week in mid-2026 **[Estimate]**.
- **[Fact]** Model releases in 2026 included Opus 4.6 (5 Feb), Sonnet 4.6 (17 Feb), Sonnet 5 (30 Jun), Sonnet 5.5 (28 Sept) and Haiku 5.5 (7 Oct) ([Claude release notes](https://support.claude.com/en/articles/12138966-release-notes), [MacRumors](https://www.macrumors.com/2026/06/30/anthropic-claude-sonnet-5/), [The New Stack](https://thenewstack.io/claude-sonnet-46-launch/)).
- **[Fact]** Atlassian DevEx 2026: **49% of developers spend 4+ hours a week managing AI tools**, and the share saving 10+ hours a week fell from 68% to ~26% ([InfoQ](https://infoq.com/news/2026/10/atlassian-devex-2026), [SD Times](https://sdtimes.com/developer-experience/61556/)).
- **[Analysis]** Four or more hours a week of "managing AI tools" is the budget RePlEx competes for. Saving even one hour a week is worth far more than $15/mo to anyone billing time.

### 8. Viral tips are often oversold or fake
- **[Fact]** The "caveman" prompt went viral: a Reddit post with ~400 comments and 54k+ GitHub stars in under three weeks. It claimed ~75% output-token savings, but independent benchmarks found **14–21% savings**, and a 6-line prompt did slightly better ([The New Stack](https://thenewstack.io/caveman-mode-token-savings/), [DEV benchmark](https://dev.to/jakguzik/i-benchmarked-the-viral-caveman-prompt-to-save-llm-tokens-then-my-6-line-version-beat-it-2o81), [Decrypt](https://decrypt.co/363440/devs-claude-talk-like-a-caveman-cut-costs-work-better)).
- **[Fact]** Viral Claude "secret codes" (e.g. L99, /ghost) were checked against Claude Code source and **don't exist** ([Amit Kothari](https://amitkoth.com/claude-cheat-codes-tested)). A blind A/B test of 40 prompt "codes" found only 7 shifted reasoning ([DEV](https://dev.to/samarth0211/i-blind-ab-tested-40-claude-prompt-codes-only-7-actually-shift-reasoning-2bo6)).
- **[Fact]** A Product Hunt forum poster: "save AI tool threads constantly… open maybe one in twenty and still feel behind every single week" ([Product Hunt](https://www.producthunt.com/p/vibecoding/how-are-you-actually-keeping-up-with-ai-tools-without-drowning)). Another founder describes being overwhelmed by everyone's bespoke Claude Code plugins, skills and harnesses ([Justin Jackson](https://justinjackson.ca/llm-struggles)).
- **[Analysis]** "Real or hype?" is both a product feature and a content format. Debunk and verify posts already get traction organically. A brand that does this systematically, with a visible Lab, can own the verdict.

### 9. Willingness to pay at $9–15/mo is proven in this audience
- **[Fact]** Skool's *Claude Code Club*: **~10.7k members at $9/mo** ([Skool](https://www.skool.com/claudecodeclub/about)), with a self-reported **$5K MRR in its first two weeks** ([Skool post](https://www.skool.com/digital-business-over-40-3931/claude-code-club-just-hit-5k-mrr-in-two-weeks-and-4-trending-in-tech)). *Early AI-dopters*: ~1.1k members at $43/mo ([Skool](https://www.skool.com/earlyaidopters)).
- **[Fact]** Matt Pocock's AI Hero: **8,500+ engineers trained in cohorts** (Aug 2026) ([AI Engineer](https://www.ai.engineer/orgs/ai-hero)). The AI Coding Crash Course costs **$299** ([AI Hero](https://www.aihero.dev/workshops/ai-coding-crash-course)).
- **[Fact]** Prosumer price anchors: Raycast Pro **$10/mo** ([Raycast](https://manual.raycast.com/billing)), Superwhisper Pro **$8.49/mo** ([Superwhisper](https://superwhisper.com/docs/billing/plans.md)), Readwise **$9.99/mo billed yearly** ([Readwise](https://readwise.io/pricing/reader)), Wispr Flow Pro **$12/mo** ([Wispr](https://wisprflow.ai/pricing)) with a reported **19% paid conversion** ([Postbeam](https://www.postbeam.ai/blog/how-wisprflow-grows)), CodeRabbit Pro **$24–30/user/mo** ([DEV](https://dev.to/rahulxsingh/coderabbit-pricing-in-2026-free-tier-pro-plans-and-enterprise-costs-1pc4)), and The Pragmatic Engineer **$15/mo** ([AI Engineer](https://ai.engineer/orgs/the-pragmatic-engineer)).
- **[Fact]** Claude Max costs $100 or $200/mo ([TechCrunch](https://techcrunch.com/2025/04/09/anthropic-rolls-out-a-200-per-month-claude-subscription)). Anthropic's paid subscriptions **more than doubled in 2026**, and Max sign-ups grew ([Unite.AI](https://www.unite.ai/claude-paid-subscriptions-more-than-double-as-consumer-momentum-builds/)).
- **[Fact]** Paid skill packs mostly sell for **$5–15 one-time** ([Agensi](https://www.agensi.io/learn/how-to-monetize-skill-md-skills-developer-guide-2026)). Individual seller revenue claims are small and unverified.
- **[Analysis]** Someone paying $100–200/mo for the model will pay 5–10% more to get measurably more out of it, but only if the value is *visible* (before/after numbers). One-off skill packs show that "a pile of skills" is a commodity. The subscription has to sell **ongoing judgement**, not files.

### 10. Content-led distribution fits
- **[Fact]** Instagram's head has named watch time, likes and **sends (DM shares)** as the top ranking signals, with sends slightly more important for reaching non-followers ([Buffer](https://buffer.com/resources/instagram-algorithms/)). A weekly tracker of AI-agent/tool TikToks counted **61.2M views across 95 videos**, with Claude Code and Cursor workflow content the strongest pattern ([Virlo](https://virlo.ai/agents/ai-agents-tools-w14-fresh-ckw6v3)).
- **[Fact]** AI newsletters reach very large audiences: The Rundown ~2M ([Dupple](https://dupple.com/learn/best-ai-newsletters-2026)), Latent Space ~200k across formats ([AI Engineer](https://ai.engineer/orgs/latent-space)). Wirecutter was bought by the NYT for a reported **$30M** in 2016 on affiliate economics ([Nieman Lab](https://niemanlab.org/2016/10/the-new-york-times-is-buying-the-gadget-and-technology-review-site-the-wirecutter-for-30-million)). Product Hunt sold for a reported **~$20M** ([TechCrunch](https://techcrunch.com/2016/12/01/angelhunt/)).
- **[Analysis / thin evidence]** The founder's observation that Reel comments say "I can't wait to tell Claude about this" is plausible but **unverified**. I found no dataset on comment behaviour. The fact that YouTube-transcript MCP servers exist to let Claude read a video from a pasted link ([GitHub](https://github.com/hancengiz/youtube-transcript-mcp)) shows the "paste link → ask agent to implement" behaviour exists, but not its size.

---

## 2. Strongest demand signals (summary)

1. **[Fact]** ~280M skill installs and 1M skills on one registry in 7 months ([Vercel](https://vercel.com/blog/state-of-agent-skills)).
2. **[Fact]** Personal AI-setup repos are among the most-starred on GitHub in 2026: mattpocock/skills (more stars than React by Sept), superpowers (~298k) and everything-claude-code (163k+) ([Digg](https://digg.com/ai/abhyj57e), [Kunal Ganglani](https://www.kunalganglani.com/blog/superpowers-agentic-skills-framework.md), [Augment](https://www.augmentcode.com/learn/everything-claude-code-hits-163k-stars)).
3. **[Fact]** 49% of developers spend 4+ hours a week managing AI tools ([InfoQ](https://infoq.com/news/2026/10/atlassian-devex-2026)).
4. **[Fact]** $50M raised by AIR to vet agent skills and plugins, and $125M raised earlier by Tessl, which pivoted to a skills registry with evals ([TechCrunch](https://techcrunch.com/2026/09/01/air-raises-50m-to-help-companies-vet-the-skills-and-add-ons-ai-agents-use/), [AI Engineer](https://www.ai.engineer/orgs/tessl)).
5. **[Fact]** Gartner advising enterprises to A/B test and tier skills ([Gartner](https://www.gartner.com/en/documents/8427013)).
6. **[Fact]** Practitioner pain on HN and blogs: "100s installed", drift checks, CLAUDE.md bloat ([HN](https://hn.svelte.dev/item/49589914), [Addy Osmani](https://addyosmani.com/blog/audit-your-agent-files/)).
7. **[Fact]** Even the platform owner thinks this matters. Anthropic ships `/insights`, which suggests CLAUDE.md rules and skills from usage ([MindStudio](https://www.mindstudio.ai/blog/claude-code-insights-command-workflow-audit)), plus a `claude-automation-recommender` plugin ([mdskill](https://mdskill.dev/anthropics/claude-plugins-official/claude-automation-recommender)) and project-signal "plugin relevance" suggestions ([Claude Code docs](https://code.claude.com/docs/en/plugin-relevance.md)). That validates the need, and it is also the main threat (section 6).

---

## 3. Analogies that worked, and what they teach

| Analogy | What happened | Lesson for RePlEx |
|---|---|---|
| Dependabot | Solo-built, acquired by GitHub in 2019 ([DEV](https://dev.to/peter/github-acquires-dependabot-i8n)) | **[Analysis]** Update bots get absorbed by platforms and made free. The outcome was an acqui-hire, not a standalone company. |
| Renovate | Acquired by WhiteSource (now Mend) in 2019, and its commercial offerings were made free ([SD Times](https://sdtimes.com/os/whitesource-acquires-automated-dependency-update-solution-renovate/)) | Same as Dependabot. Updating is a feature; the business was in security. |
| Snyk | Built a trust layer on open-source packages; 2025 revenue ~$309M ([Calcalist](https://www.calcalistech.com/ctechnews/article/avq0a9l5n)); ~$326M ARR by Feb 2026 [Estimate] ([Sacra](https://sacra.com/research/snyk-at-326m-arr-growing-7-yoy/)) | **Trust/vetting of third-party code is a big business.** Its founder (Guy Podjarny) now runs Tessl, which is applying the same playbook to skills. |
| Consumer Reports | ~5M members; takes no ads or free samples for testing ([CR](https://www.consumerreports.org/annual-report/2025/impact/), [inkl](https://www.inkl.com/news/is-consumer-reports-legit-the-product-testing-firm-explained)) | Independent testing plus visible independence sustains a subscription for decades. |
| Wirecutter | ~$30M acquisition; ~$150M/yr in transactions driven ([Fortune](https://fortune.com/2016/10/24/nyt-wirecutter/)) | "We tested it so you don't have to" builds trust that converts. |
| Dependabot + APM (Nov 2026) | Dependabot now opens PRs for skill version updates in `apm.yml` ([GitHub Changelog](https://github.blog/changelog/2026-11-03-dependabot-version-updates-support-agent-package-manager/), [microsoft/apm](https://github.com/microsoft/apm)) | **[Analysis]** The plumbing is commoditised. RePlEx should sit *above* it: judgement, testing and personalisation. |

**[Analysis]** The pattern is that **distribution or update mechanics get absorbed by platforms, while independent judgement and trust (Snyk, Consumer Reports, Wirecutter) stay standalone businesses.** RePlEx should be positioned as the latter.

---

## 4. Tailwinds
- **[Fact]** Release cadence: ~4–8 Claude Code releases a week and several frontier model releases a year (section 1.7).
- **[Fact]** Enterprise governance tooling is arriving. Claude Code supports managed plugin allowlists, required marketplaces and blocklists via org settings ([Claude Code docs](https://code.claude.com/docs/en/plugins/org)). Gartner says to govern skills as software assets with registries, owners and approval ([Gartner abstract](https://www.gartner.com/en/documents/8427013)). This creates a slot for a third-party *approved catalogue* that plugs into existing allowlists.
- **[Fact]** Security incidents recur and are growing (ClawHavoc counts more than doubled as ClawHub grew) ([Unit 42](https://unit42.paloaltonetworks.com/openclaw-ai-supply-chain-risk/)).
- **[Fact]** Cross-vendor standards (SKILL.md, AGENTS.md) mean one tested skill can serve Claude Code, Codex and Cursor users ([OpenAI](https://developers.openai.com/codex/skills), [Linux Foundation](https://linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation)).
- **[Fact]** Developer trust in AI output is low. Only ~6.6% would trust AI for important decisions, and about half trust output they can verify easily ([IT Brief](https://itbrief.com.au/story/stack-overflow-survey-shows-developers-trust-ai-with-caveats)). Verification is a selling point.

---

## 5. Best initial customer segment

| Segment | Size evidence | WTP evidence | Reachability for solo founder | Competition | Verdict |
|---|---|---|---|---|---|
| **Heavy Claude Code solo builders / indie devs / technical founders** | Millions of weekly agent users; Max tier growing | Already pay $100–200/mo for Max; $9–15 communities and newsletters convert | High: founder is one; X/YouTube/Reels/HN | Free repos, Anthropic built-ins | **Best initial wedge** |
| Non-technical "vibe coders" from Instagram | Large (Lovable ~80% non-technical, self-reported) | Low and uncertain; churny | High via Reels | Lovable/Replit built-ins | Top-of-funnel audience, not first payer |
| Small agencies / dev shops (3–30 devs) | Unknown size; guides show pain standardising setups across clients ([guide](https://theluckystrike.github.io/claude-skills-guide/how-agencies-use-claude-code-for-client-projects)) | Plausible $20–50/seat; unproven | Medium | Low today | **Best second segment** (team tier) |
| Enterprises (approved skill catalogue) | Strong (Gartner, AIR $50M) | Strong | Low for a solo founder | Tessl ($125M), AIR ($50M), Snyk, Anthropic org controls | Validated, but not where to start |

**[Analysis]** Start with **heavy Claude Code solo builders**, for these reasons:
1. They feel all three pains: keeping up, bloat and safety.
2. They have a repo, so "fits your project" and "tested on your setup" are real rather than abstract.
3. They already spend heavily on AI, so $12–20/mo is a rounding error if the value is shown in numbers.
4. The founder can do customer development on himself and his peers.
5. The Claude Code-only scope keeps the Lab tractable.

Treat Instagram non-technical users as the *audience* for free verdict content and the newsletter, and convert the technical subset. Add a **Team** tier for agencies once the Lab has credibility. That tier is a shared approved catalogue plus drift reports, exported as a private marketplace that plugs into Claude Code's managed allowlists.

---

## 6. Competitive landscape: where the white space is (honest)

| Player | What it does | Gap RePlEx can own |
|---|---|---|
| **Tessl** ([task evals](https://tessl.io/blog/introducing-task-evals-measure-whether-your-skills-actually-work/), [skills lifecycle](https://tessl.io/blog/skills-are-software-and-they-need-a-lifecycle-introducing-skills-on-tessl/)) | Registry of security-scanned skills with review and task evals (with vs without skill); repo-level evals in beta; teams focus | **Closest competitor.** Developer- and team-oriented and registry-first. It does not start from *any pasted link* (a Reel, a tweet) and give a plain-English verdict and implementation. |
| **AIR** ([TechCrunch](https://techcrunch.com/2026/09/01/air-raises-50m-to-help-companies-vet-the-skills-and-add-ons-ai-agents-use/)) | Enterprise inline firewall and allowlist for skills, plugins and MCP | Security only, enterprise only; no "is this tip useful for me" layer |
| **Dependabot + APM** ([GitHub](https://github.blog/changelog/2026-11-03-dependabot-version-updates-support-agent-package-manager/)) | Version bumps for declared skills | No discovery, judgement or testing; version updates only, not security updates |
| **Anthropic built-ins**: `/insights`, `claude-automation-recommender`, plugin relevance suggestions | Suggests rules, skills and plugins from usage or repo signals | Read-only recommendations; vendor-specific; not independent; no "is this viral tip real" verdict; no cross-vendor testing |
| **skills.sh / Agensi / marketplaces** | Directories, install counts, "security scanned" badges | Popularity is not efficacy; no personalised fit or test |
| **Skool communities / courses** | Humans curating tips | Not personalised and not automated, but they prove WTP |

**[Analysis]** The white space is the **consumer-grade, link-first, independent verdict plus tested install**. Nobody found yet combines *paste any link → real/hype verdict with evidence → fit to my repo → safety scan → tested before/after → one-click install with undo → later retire it*. This confirms the prior research. The biggest risk is Anthropic extending `/insights` and relevance suggestions into something similar. The defence is cross-vendor neutrality and a public testing record that a vendor cannot credibly provide about its own ecosystem.

---

## 7. The 3 features that matter most, and what to cut

### Keep (the MVP)
1. **Paste-a-link Verdict Card**. For any URL (Reel, TikTok, X, YouTube, blog, paper): what it claims, whether it's real, tested or hype (with evidence and a link to the Lab result if one exists), whether you already have it, what would change in *your* repo, and effort and risk. *Why:* it is the viral, shareable unit, and it matches the observed behaviour of pasting links into agents.
2. **Safe Install with diff, undo and safety scan**. Turn the item into a skill, hook or setting, show the exact diff, scan it (prompt injection, exfiltration, secrets, "prerequisite install" patterns as in ClawHavoc), install with one click, and roll back with one click. *Why:* it converts the verdict into value and addresses a documented, funded fear.
3. **Measured "Does it help?" plus retire/replace**. A central Lab per project type (start with Next.js/Supabase-style web apps, the founder's stack) runs with/without/placebo comparisons over repeated runs, plus a light smoke test on the user's repo. A monthly "setup health" report flags skills that never trigger, overlap or regressed after a model release. *Why:* the research shows effects are heterogeneous and bloat hurts, and Gartner and Google both prescribe exactly this.

### Cut or defer
- **Project knowledge graph / "map"**: *revised after the scope addition (see section 7b).* Keep a **thin** version, not as a standalone product: (a) as hidden infrastructure that powers "fits your repo" verdicts and project-type detection, and (b) as a free plain-English "what your app is" view used as an acquisition hook. Defer the Obsidian-level graph, and do not lead with token-savings claims.
- **Bug, duplicate-code and anti-hallucination checks**: a CodeRabbit-style code review market, off-thesis. Cut.
- **Full skill creator with "taste interviews"**: attractive, but self-generated skills show negligible or negative benefit in SkillsBench. If built later, gate it behind the same Lab testing. Defer.
- **Continuous scraping of "all AI news"**: costly and noisy. Replace it with a curated weekly intake plus user-pasted links, which double as a demand signal for what to test next.
- **Multi-tool support at launch (Codex, Cursor)**: start with Claude Code only and add Codex second (shared SKILL.md standard).
- **Newsletter**: keep, but as *distribution* (weekly "Lab results" with an Implement button), not as a product.

---

## 7b. Scope addition: project memory and knowledge-graph layer

*The proposal: connect a repo, and RePlEx keeps its own memory of it as a knowledge graph with a complexity slider. At one end is a plain-English view (what the product does, how parts connect, the stack). At the other is an Obsidian-level graph. The same graph serves new chats and agents via MCP, so they don't re-read the repo and history.*

### Evidence the layer is valuable

**A. Token, limit and context pain is real and loud.**
- **[Fact]** Usage-limit complaints recur through 2025–26. Weekly caps were added Aug 2025 ([TechCrunch](https://techcrunch.com/2025/07/28/anthropic-unveils-new-rate-limits-to-curb-claude-code-power-users/)). Developers alleged a ~60% cut in Jan 2026 ([The Register](https://www.theregister.com/2026/01/05/claude_devs_usage_limits/)). In Mar–Apr 2026 Anthropic admitted users were hitting limits "way faster than expected" ([DevClass](https://www.devclass.com/ai-ml/2026/04/01/anthropic-admits-claude-code-users-hitting-usage-limits-way-faster-than-expected/5213575), [MacRumors](https://www.macrumors.com/2026/03/26/claude-code-users-rapid-rate-limit-drain-bug/)).
- **[Fact, anecdotal samples]** Developers who analysed their own logs found **~97% of Claude Code tokens are cache re-reads of conversation history**, and whole-file reads were ~13% in one 32-session sample ([DEV](https://dev.to/ploofnexa/i-measured-where-claude-code-actually-spends-tokens-968-is-re-reading-history-my-typing-was-16gm), [DEV 187 sessions](https://dev.to/singyee/i-analyzed-187-claude-code-sessions-6744-worth-of-tokens-heres-where-they-actually-went-2ae5)). Anthropic's own guidance is to clear context between tasks ([Claude](https://claude.com/resources/articles/maximizing-the-value-of-your-claude-code-sessions)).
- **[Analysis]** This favours the *memory for new sessions* part of the idea, which lets you start fresh with a compact project brief instead of dragging history along. The *graph instead of file reads* part targets a smaller slice of spend.

**B. Graph and index tools do cut tokens, with a quality trade-off.**
- **[Fact]** Codebase-Memory (arXiv 2603.27277, 31 repos): a Tree-Sitter graph over MCP used **10x fewer tokens and 2.1x fewer tool calls**, but answer quality was **83% vs 92%** for a file-exploration agent. It matched or beat the explorer on graph-native queries (callers, hubs) in 19/31 languages ([arXiv](https://arxiv.org/abs/2603.27277)). The README's "99% fewer tokens" covers only five structural queries ([GitHub](https://github.com/Sandeep-Latentforce/codebase-memory-mcp)).
- **[Fact, vendor]** CodeGraph-style MCP servers report **47–59% fewer tokens and 16–35% lower cost** with vs without the server in Claude Code, varying widely by repo ([12122J/codegraph](https://github.com/12122J/codegraph), [scraix/codegraph](https://github.com/scraix/codegraph)). Cursor reports semantic search gives **+12.5% answer accuracy** on average and works best *combined with* grep, with bigger gains on 1,000+-file repos ([Cursor](https://cursor.com/blog/semsearch)). Augment claims 30–80% quality improvement from its Context Engine MCP (GA Feb 2026), self-reported ([Augment](https://augmentcode.com/blog/context-engine-mcp-now-live)).
- **[Fact]** Counter-evidence: Boris Cherny said early Claude Code tried RAG with a vector DB, and **agentic search (grep/glob) worked better** ([secondary summary](https://ayushjj.github.io/knowledge-graph/insight/agentic-search-beats-rag-for-live-codebases)). ETH's AGENTS.md study (ICLR 2026) found **LLM-generated context files reduced task success and raised inference cost by 20%+**. Developer-written files helped slightly ([arXiv 2602.11988](https://arxiv.org/abs/2602.11988)).
- **[Analysis]** So an auto-generated map can *hurt* agents if it is dumped into context. It helps when it is *queried on demand* for structural questions. This is exactly the kind of claim RePlEx's own Lab should test (map vs no map) before marketing it.

**C. Demand for codebase understanding is proven, and well-funded players exist.**
- **[Fact]** DeepWiki (Cognition) indexed 50k+ top repos at launch ([Cognition](https://cognition.ai/blog/deepwiki)). A case study reports **1.4M repos indexed and 20M+ queries** (undated, [ZenML](https://www.zenml.io/llmops-database/auto-generated-codebase-documentation-and-intelligence-at-scale)). It ships an MCP server that Claude Code can query ([Devin docs](https://docs.devin.ai/work-with-devin/deepwiki-mcp)).
- **[Fact]** Google launched **Code Wiki** (Nov 2025), which offers continuously updated, Gemini-generated docs plus chat. A private-repo Gemini CLI extension was announced and waitlisted ([Google Developers](https://developers.googleblog.com/en/introducing-code-wiki-accelerating-your-code-understanding/), [The Register](https://www.theregister.com/2025/11/17/google_previews_code_wiki/)).
- **[Fact]** Funding: Augment raised $227M at a ~$977M valuation in 2024 ([Augment](https://www.augmentcode.com/blog/augment-inc-raises-227-million)). Potpie raised $2.2M in Feb 2026 for a code knowledge graph ([GlobeNewswire](https://www.globenewswire.com/news-release/2026/02/23/3242671/0/en/potpie-ai-raises-2-2-million-to-make-ai-agents-usable-inside-real-world-engineering-systems.html)). Cognee raised $7.5M in Feb 2026 for an agent-memory graph ([Dealroom](https://dealroom.co/news/125999-cognee-raises-7-5m-to-build-memory-layer-for-ai-agents/)). **Graphify**, an open-source code-to-graph skill with an Obsidian export, is now **Graphify Labs (YC S26)** ([Dealroom](https://app.dealroom.co/companies/graphify_labs_yc_s26), [GitHub](https://github.com/safishamsi/graphify), [DEV review](https://dev.to/andrew-ooo/graphify-review-turn-your-codebase-into-a-queryable-graph-ec)). A Skool community already teaches a "Graphify + Obsidian" Claude Code setup ([Skool](https://www.skool.com/cc-strategic-ai/claude-code-knowledge-graph-setup-graphify-obsidian)).

**D. Non-technical builders struggle to understand their own apps.**
- **[Fact, anecdotal]** Reporting describes a "vibe coding hangover" ([Fast Company](https://www.fastcompany.com/91398622/the-vibe-coding-hangover-is-upon-us)) and a market of developers paid to fix vibe-coded apps ([Futurism](https://futurism.com/vibe-code-real-programmers-fix-software.md)). There are also forum threads about vibe-coded apps becoming an "unfixable mess" ([OpenAI forum](https://community.openai.com/t/when-vibe-coding-turns-into-an-unfixable-mess/1374390)). With Lovable at $500M run-rate and a self-reported ~80% non-technical user base (section 1.1), the population is large.
- **[Fact]** Small tools have appeared that target exactly this: Verilay ("explain what's inside your AI-built app in plain English", May 2026), Codedocent and PrefXplain ([Indie Hackers](https://www.indiehackers.com/product/verilay), [Hackaday](https://hackaday.io/project/205016-codedocent-a-guided-tour-of-any-codebase), [PyPI](https://pypi.org/project/prefxplain/)). None has visible traction yet.
- **[Fact] Cautionary analogy:** CodeSee (visual codebase maps for humans, ~$10M raised) reportedly **struggled to convert free users to paid** and shut down before GitKraken acquired its tech in 2024 ([GitKraken](https://gitkraken.com/press/gitkraken-acquires-codesee-launches-devex-platform), [Loot Drop profile](https://www.loot-drop.io/startup/2500-codesee)).

**E. CLAUDE.md / AGENTS.md maintenance pain** is covered in section 1.4 (bloat, drift, append-only growth). **[Fact]** Claude Code now ships **auto memory** by default: per-project notes loaded each session, first 200 lines / 25KB ([Claude Code docs](https://code.claude.com/docs/en/memory)). That partly overlaps "memory for new chats".

### Is "one map for humans and agents" a genuine differentiator?
- **[Fact]** Not on its own. DeepWiki (human wiki + MCP `ask_question`) and Google Code Wiki (human docs + chat) already serve both audiences from one generated artefact. Graphify outputs both a queryable graph and an Obsidian vault.
- **[Analysis]** What *is* still open:
  1. **The complexity slider aimed at non-technical owners of private, vibe-coded apps.** DeepWiki and Code Wiki target public repos and developers, and private-repo support is paid (Devin) or waitlisted (Google).
  2. **Tying the map to RePlEx's core loop.** The map is what lets a Verdict Card say "this tip touches *your* `auth/` and Stripe webhook, effort M". It also lets the Lab pick the right project type and lets retire/replace see which skills are dead for this repo. Competitors' maps answer "what is this code". RePlEx's would answer "what should change in this code's AI setup, and why". That combination is unique as far as I found.

### Verdict on the layer
- **[Analysis] Valuable as an enabler, weak as a standalone paid product.** Demand signals are strong: limit pain, funded context engines, DeepWiki scale and non-technical confusion. But the space is crowded with free or funded offerings (DeepWiki, Code Wiki, Augment, Graphify/YC, Codebase-Memory OSS, Claude auto memory). Agent-side benefits are mixed: 10x fewer tokens but −9pp quality in the best academic study, and LLM-generated context files hurt in the ETH study. And map-only products have failed to monetise (CodeSee).
- **[Analysis] Recommended shape:**
  1. Build on open source (Tree-Sitter / codebase-memory-style graph) rather than from scratch.
  2. Expose it via MCP for **on-demand structural queries plus a short "session brief"**. Never dump it into CLAUDE.md.
  3. Ship the **plain-English level free** as the hook for Lovable/Bolt/Replit-style builders ("understand your app in 2 minutes"), and use it to drive the paid verdict and install loop.
  4. **Test it in the Lab** (map vs no map, tokens *and* success rate), publish the numbers, and only claim savings you've measured.
  5. Defer the Obsidian-level view until power users ask for it, since Graphify already exports to Obsidian.

---

## 8. What makes it defensible over time
1. **[Analysis] A proprietary outcome dataset.** Which tips and skills help which project types, on which model versions, by how much, and which ones regress after a model release. Every Lab run and every install/uninstall adds to it. Directories have popularity data; RePlEx would have *efficacy* data.
2. **[Analysis] Independence as brand.** Model vendors cannot credibly rate their own ecosystem or recommend a competitor's practice. Consumer Reports (no ads, no free samples) is the template.
3. **[Analysis] A retire/replace loop creates retention.** Model releases continually age setups (section 1.7), so the value recurs, much as a security scanner's does.
4. **[Analysis] Content flywheel.** Public "we tested the viral tip" results attract links. Links bring users, and users paste links that tell you what to test next.
5. **[Analysis] The repo map as switching cost.** Once RePlEx holds a maintained map plus the history of which changes helped *this* repo, leaving means losing that personal context. This only works if the map stays accurate and is tested.
6. **[Analysis] A later team or enterprise path.** Export a tested, approved catalogue as a private marketplace that plugs into Claude Code managed settings. This follows the Snyk route from developer love to team purchase.

**Honest caveat:** the technical moat is low. The moat has to be data plus brand plus speed, and Anthropic or Tessl could close the consumer gap if they chose to.

---

## 9. Distribution advantages
- **[Analysis]** Make verdict cards highly shareable and DM-able, since Instagram weights sends ([Buffer](https://buffer.com/resources/instagram-algorithms/)). Publish a "Tested: real or hype?" series on Reels, TikTok and X with Lab numbers. Debunks of viral tips (caveman, "secret codes") have already spread on their own (section 1.8).
- **[Analysis]** Creator partnerships: give AI-tip creators a "Verified in the RePlEx Lab" badge and a one-click "Implement this" link in their bio or comments. That turns their audience's "I'll tell Claude about this" into an install. Creators gain credibility, and RePlEx gains distribution.
- **[Analysis]** A share-to-app flow (iOS/Android share sheet → RePlEx) matches the save-and-forget behaviour ("open maybe one in twenty") seen in the [Product Hunt thread](https://www.producthunt.com/p/vibecoding/how-are-you-actually-keeping-up-with-ai-tools-without-drowning), the same pattern Readwise monetises at ~$10/mo.
- **[Analysis]** The founder can dogfood in public, using his own Next.js/Supabase/Stripe projects as the first Lab.

---

## 10. Where evidence is thin (validate next)
- **Comment behaviour on Reels ("tell Claude about this")**: no data found. *Cheap test:* scrape or tally comments on 50 top AI-tip Reels.
- **Willingness to pay for *verdicts* specifically**, as opposed to communities or courses: unproven. *Test:* a landing page with $12/mo pre-orders, plus a free weekly "Lab results" newsletter, measuring conversion.
- **Whether Lab results generalise to a user's repo**: SkillsBench shows domain variance, and repo-level transfer is unknown. Even Tessl lists repo-level evals as beta.
- **Claude Code absolute user counts**: Anthropic publishes growth multiples, not WAU totals.
- **Some figures are self-reported or secondary**, including Vercel install totals, star counts, Skool MRR, Lovable's non-technical share and Cursor DAU. Treat them as directional.
- **Platform risk timing**: how far Anthropic will take `/insights` and plugin relevance suggestions is unknown.

---

## Sources
- https://www.bloomberg.com/news/articles/2026-02-20/the-surprise-hit-that-made-anthropic-into-an-ai-juggernaut-mlve4nc2
- https://simonwillison.net/2026/Feb/12/anthropic/
- https://fourweekmba.com/ai-claude-code-run-rate-agentic-layer/
- https://officechai.com/ai/anthropic-says-its-revenue-run-rate-has-now-touched-47-billion/
- https://www.businesstoday.in/amp/technology/story/openai-codex-celebrates-3-million-weekly-users-ceo-sam-altman-resets-usage-limits-524717-2026-04-08
- https://openai.com/index/codex-for-knowledge-work
- https://axios.com/2026/06/02/openai-codex-knowledge-workers
- https://thenewstack.io/gpt-5-6-codex-user-surge/
- https://thenextweb.com/news/cursor-anysphere-2-billion-funding-50-billion-valuation-ai-coding
- https://quashbugs.com/blog/cursor-ai-statistics-users-growth-funding
- https://itbrief.com.au/story/stack-overflow-survey-shows-developers-trust-ai-with-caveats
- https://techcrunch.com/2026/06/09/lovable-says-it-has-hit-500m-in-annualized-revenue-with-1-million-new-projects-a-week/
- https://goodfest.westfield.com/2026/06/5-surprising-things-we-just-learned-about-the-people-who-use-lovable/
- https://vercel.com/blog/state-of-agent-skills
- https://dev.to/skillselion/vercels-agent-browser-just-crossed-600k-installs-the-fastest-accelerating-skill-in-the-claude-4k48
- https://digg.com/ai/abhyj57e
- https://trendshift.io/repositories/21589
- https://dev.to/yimtheppariyapol/mattpocockskills-review-a-real-engineers-claude-160k-stars-4d3f
- https://rywalker.com/research/superpowers-skills-framework
- https://www.kunalganglani.com/blog/superpowers-agentic-skills-framework.md
- https://www.augmentcode.com/learn/everything-claude-code-hits-163k-stars
- https://medium.com/@tentenco/everything-claude-code-inside-the-82k-star-agent-harness-thats-dividing-the-developer-community-4fe54feccbc1
- https://www.bleepingcomputer.com/news/artificial-intelligence/anthropic-turns-claude-into-an-ai-marketplace-with-2-000-plus-plugins-and-connectors/
- https://www.developersdigest.tech/blog/best-claude-code-skills-2026
- https://developers.openai.com/codex/skills
- https://www.digitalapplied.com/blog/codex-cli-cross-harness-skill-portability-lock-in
- https://linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation
- https://arxiv.org/abs/2602.12670
- https://arxiv.org/html/2602.12670v1
- https://neurips.cc/virtual/2026/poster/139353
- https://langchain.com/blog/improving-deep-agents-with-harness-engineering
- https://blog.langchain.com/better-harness-a-recipe-for-harness-hill-climbing-with-evals
- https://cloud.google.com/blog/topics/developers-practitioners/evaluate-agent-skills-before-they-bloat-your-context-window
- https://cloud.google.com/blog/topics/developers-practitioners/behind-the-scenes-how-we-build-test-and-scale-google-agent-skills
- https://developers.googleblog.com/en/the-anatomy-of-harness-engineering-how-to-evaluate-iterate-and-guard-ai-coding-agents/
- https://arxiv.org/html/2605.24050
- https://arxiv.org/pdf/2601.04748
- https://hn.svelte.dev/item/49589914
- https://addyosmani.com/blog/audit-your-agent-files/
- https://dev.to/rizzdev/every-model-release-quietly-ages-your-skills-and-claudemd-22lf
- https://www.mindstudio.ai/blog/context-rot-claude-code-skills-bloated-files
- https://arxiv.org/abs/2602.06547
- https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/
- https://thehackernews.com/2026/02/researchers-find-341-malicious-clawhub.html
- https://unit42.paloaltonetworks.com/openclaw-ai-supply-chain-risk/
- https://techcrunch.com/2026/09/01/air-raises-50m-to-help-companies-vet-the-skills-and-add-ons-ai-agents-use/
- https://www.pymnts.com/news/investment-tracker/2026/ai-agent-security-startup-air-raises-50-million-to-guard-enterprise-supply-chains/
- https://www.cio.com/article/4245820/claude-code-codex-and-cursor-have-become-part-of-your-software-supply-chain-without-approval.html
- https://www.gartner.com/en/documents/8427013
- https://www.gartner.com/en/newsroom/press-releases/2026-05-20-gartner-says-the-market-for-enterprise-ai-coding-agents-is-entering-a-new-phase-of-expansion-and-competitive-realignment
- https://www.thoughtworks.com/content/dam/thoughtworks/documents/radar/2026/11/tr_technology_radar_vol_35_en.pdf
- https://www.thoughtworks.com/radar/techniques/self-improving-harness
- https://www.thoughtworks.com/de/radar/techniques/enterprise-harness
- https://martinfowler.com/articles/harness-engineering.html
- https://dev.to/ji_ai/17-claude-code-releases-in-30-days-everything-that-changed-1ec8
- https://code.claude.com/docs/en/whats-new
- https://support.claude.com/en/articles/12138966-release-notes
- https://www.macrumors.com/2026/06/30/anthropic-claude-sonnet-5/
- https://thenewstack.io/claude-sonnet-46-launch/
- https://infoq.com/news/2026/10/atlassian-devex-2026
- https://sdtimes.com/developer-experience/61556/
- https://thenewstack.io/caveman-mode-token-savings/
- https://dev.to/jakguzik/i-benchmarked-the-viral-caveman-prompt-to-save-llm-tokens-then-my-6-line-version-beat-it-2o81
- https://decrypt.co/363440/devs-claude-talk-like-a-caveman-cut-costs-work-better
- https://amitkoth.com/claude-cheat-codes-tested
- https://dev.to/samarth0211/i-blind-ab-tested-40-claude-prompt-codes-only-7-actually-shift-reasoning-2bo6
- https://www.producthunt.com/p/vibecoding/how-are-you-actually-keeping-up-with-ai-tools-without-drowning
- https://justinjackson.ca/llm-struggles
- https://www.skool.com/claudecodeclub/about
- https://www.skool.com/digital-business-over-40-3931/claude-code-club-just-hit-5k-mrr-in-two-weeks-and-4-trending-in-tech
- https://www.skool.com/earlyaidopters
- https://www.ai.engineer/orgs/ai-hero
- https://www.aihero.dev/workshops/ai-coding-crash-course
- https://manual.raycast.com/billing
- https://superwhisper.com/docs/billing/plans.md
- https://readwise.io/pricing/reader
- https://wisprflow.ai/pricing
- https://www.postbeam.ai/blog/how-wisprflow-grows
- https://dev.to/rahulxsingh/coderabbit-pricing-in-2026-free-tier-pro-plans-and-enterprise-costs-1pc4
- https://ai.engineer/orgs/the-pragmatic-engineer
- https://techcrunch.com/2025/04/09/anthropic-rolls-out-a-200-per-month-claude-subscription
- https://www.unite.ai/claude-paid-subscriptions-more-than-double-as-consumer-momentum-builds/
- https://www.agensi.io/learn/how-to-monetize-skill-md-skills-developer-guide-2026
- https://buffer.com/resources/instagram-algorithms/
- https://virlo.ai/agents/ai-agents-tools-w14-fresh-ckw6v3
- https://dupple.com/learn/best-ai-newsletters-2026
- https://ai.engineer/orgs/latent-space
- https://niemanlab.org/2016/10/the-new-york-times-is-buying-the-gadget-and-technology-review-site-the-wirecutter-for-30-million
- https://fortune.com/2016/10/24/nyt-wirecutter/
- https://techcrunch.com/2016/12/01/angelhunt/
- https://github.com/hancengiz/youtube-transcript-mcp
- https://www.mindstudio.ai/blog/claude-code-insights-command-workflow-audit
- https://mdskill.dev/anthropics/claude-plugins-official/claude-automation-recommender
- https://code.claude.com/docs/en/plugin-relevance.md
- https://code.claude.com/docs/en/plugins/org
- https://dev.to/peter/github-acquires-dependabot-i8n
- https://sdtimes.com/os/whitesource-acquires-automated-dependency-update-solution-renovate/
- https://www.calcalistech.com/ctechnews/article/avq0a9l5n
- https://sacra.com/research/snyk-at-326m-arr-growing-7-yoy/
- https://www.consumerreports.org/annual-report/2025/impact/
- https://www.inkl.com/news/is-consumer-reports-legit-the-product-testing-firm-explained
- https://github.blog/changelog/2026-11-03-dependabot-version-updates-support-agent-package-manager/
- https://github.com/microsoft/apm
- https://www.ai.engineer/orgs/tessl
- https://tessl.io/blog/introducing-task-evals-measure-whether-your-skills-actually-work/
- https://tessl.io/blog/skills-are-software-and-they-need-a-lifecycle-introducing-skills-on-tessl/
- https://theluckystrike.github.io/claude-skills-guide/how-agencies-use-claude-code-for-client-projects

### Sources added for section 7b (knowledge graph / memory)
- https://techcrunch.com/2025/07/28/anthropic-unveils-new-rate-limits-to-curb-claude-code-power-users/
- https://www.theregister.com/2026/01/05/claude_devs_usage_limits/
- https://www.devclass.com/ai-ml/2026/04/01/anthropic-admits-claude-code-users-hitting-usage-limits-way-faster-than-expected/5213575
- https://www.macrumors.com/2026/03/26/claude-code-users-rapid-rate-limit-drain-bug/
- https://dev.to/ploofnexa/i-measured-where-claude-code-actually-spends-tokens-968-is-re-reading-history-my-typing-was-16gm
- https://dev.to/singyee/i-analyzed-187-claude-code-sessions-6744-worth-of-tokens-heres-where-they-actually-went-2ae5
- https://claude.com/resources/articles/maximizing-the-value-of-your-claude-code-sessions
- https://arxiv.org/abs/2603.27277
- https://github.com/Sandeep-Latentforce/codebase-memory-mcp
- https://github.com/12122J/codegraph
- https://github.com/scraix/codegraph
- https://cursor.com/blog/semsearch
- https://augmentcode.com/blog/context-engine-mcp-now-live
- https://www.augmentcode.com/blog/augment-inc-raises-227-million
- https://ayushjj.github.io/knowledge-graph/insight/agentic-search-beats-rag-for-live-codebases
- https://arxiv.org/abs/2602.11988
- https://cognition.ai/blog/deepwiki
- https://www.zenml.io/llmops-database/auto-generated-codebase-documentation-and-intelligence-at-scale
- https://docs.devin.ai/work-with-devin/deepwiki-mcp
- https://developers.googleblog.com/en/introducing-code-wiki-accelerating-your-code-understanding/
- https://www.theregister.com/2025/11/17/google_previews_code_wiki/
- https://www.globenewswire.com/news-release/2026/02/23/3242671/0/en/potpie-ai-raises-2-2-million-to-make-ai-agents-usable-inside-real-world-engineering-systems.html
- https://dealroom.co/news/125999-cognee-raises-7-5m-to-build-memory-layer-for-ai-agents/
- https://app.dealroom.co/companies/graphify_labs_yc_s26
- https://github.com/safishamsi/graphify
- https://dev.to/andrew-ooo/graphify-review-turn-your-codebase-into-a-queryable-graph-ec
- https://www.skool.com/cc-strategic-ai/claude-code-knowledge-graph-setup-graphify-obsidian
- https://www.fastcompany.com/91398622/the-vibe-coding-hangover-is-upon-us
- https://futurism.com/vibe-code-real-programmers-fix-software.md
- https://community.openai.com/t/when-vibe-coding-turns-into-an-unfixable-mess/1374390
- https://www.indiehackers.com/product/verilay
- https://hackaday.io/project/205016-codedocent-a-guided-tour-of-any-codebase
- https://pypi.org/project/prefxplain/
- https://gitkraken.com/press/gitkraken-acquires-codesee-launches-devex-platform
- https://www.loot-drop.io/startup/2500-codesee
- https://code.claude.com/docs/en/memory
