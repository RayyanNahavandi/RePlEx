# RePlEx: the bear case

*Analyst stance: skeptical. Date: 2026-12-01. Every claim is labelled **[Fact]** (with its source), **[Estimate]** or **[Analysis]** (my judgment). The full source list is at the end.*

Method note: all evidence came from web search. Direct page fetches to arxiv.org, claudemarketplaces.com and alphasignal.ai were blocked by this session's network, so the arXiv figures come from abstracts and search snippets, not from reading the full PDFs. Where versions of a paper disagree, this report says so.

---

## 0. One-paragraph verdict

**[Analysis]** RePlEx is built on an assumption the 2026 research does not support: that pushing a steady stream of new "best practices" (skills, hooks, rules, context files) into an agent setup makes it better. Independent benchmarks show that most skills do nothing. In **web development, the founder's target niche**, adding skills on average *lowers* pass rates and multiplies token cost. LLM-generated context files slightly hurt, and LLM-*self-generated* skills give no benefit. Meanwhile the vendors have already shipped free versions of most of the pipeline inside the tools themselves: plugin auto-update, project-signal plugin recommendations, `/insights` suggestions, skill-creator A/B evals against a baseline, Copilot Memory, and security-scored registries. What remains is (a) a news-to-skill converter that half a dozen free GitHub projects already do, (b) an eval "Lab" that the noise and model-transfer findings say cannot give per-user guarantees, and (c) a consumer subscription in a category with documented poor retention, sold to people who already pay their model vendor. The proposed **memory / knowledge-graph layer** makes this worse, not better. It enters the most crowded niche in AI dev tools (Graphify, YC S26, 108K+ stars; DeepWiki; Augment; Claude Code's default-on auto memory; Copilot Memory; Entire's $60M seed). Its token savings are self-reported and measured on structural questions, not real tasks. A stale graph actively misleads agents. And it requires hosting users' source code. In its current shape, it is a feature, not a company.

---

## 1. Top 10 reasons it won't work (ranked by severity)

### #1. The core premise is empirically weak, and negative in web dev
- **[Fact]** In *Signal or Noise? A Benchmark Study of Agent Skills in Web Development* (arXiv 2608.23067), injecting a skill **lowered mean Pass@2 by 1.3% to 4.2% across four models** and raised token cost by **72% to 394%**. Gains appeared in only 17% to 36% of skill-project pairs. Skill rankings **transfer weakly between models**. The authors say to treat a skill "as a hypothesis about a specific skill-project-model combination, not a portable asset." https://arxiv.org/html/2608.23067 , https://www.researchgate.net/publication/413592761_Signal_or_Noise_A_Benchmark_Study_of_Agent_Skills_in_Web_Development
- **[Fact]** SWE-Skills-Bench (arXiv 2603.15401) pairs 49 public SWE skills with about 565 real-repo tasks. The **average gain was only +1.2%**, token overhead went as high as +451% with pass rates unchanged, and three skills degraded performance by up to 10% "due to version-mismatched guidance." A later version reportedly found that **92 of 98 skills had no statistically significant effect**. https://arxiv.org/abs/2603.15401 , https://deeplearn.org/arxiv/857677/swe-skills-bench:-do-agent-skills-actually-help-in-real-world-software-engineering
- **[Fact]** SkillsBench (arXiv 2602.12670): curated skills gave +16.2pp on average, but **only +4.5pp in Software Engineering**, and **self-generated skills gave no benefit (about −1.3pp)**. https://arxiv.org/abs/2602.12670 , https://arxiv.org/pdf/2602.20867
- **[Fact]** A noise-aware reanalysis of SkillsBench (arXiv 2611.33943) found that about 17% of the summed lift came from grader dependencies smuggled in through the skill package. Only 26 to 30 of 83 tasks showed significant positive lift after FDR control. https://arxiv.org/html/2611.33943v1
- **[Fact]** ETH Zurich, *Evaluating AGENTS.md* (arXiv 2602.11988): **LLM-generated context files reduced task success** compared with no context file (about −3%) and raised inference cost by more than 20%. Developer-written files helped only marginally (about +4%). Architecture overviews **did not** reduce the time spent locating files. https://arxiv.org/html/2602.11988 , https://infoq.com/news/2026/03/agents-context-file-value-review/
- **[Fact]** *Do Personalized Skills Help Coding Agents?* (arXiv 2608.10319): skills distilled from a developer's own sessions gave **small, uneven gains**. Generic pooled skills did best, and skills cost more tokens and time. https://arxiv.org/abs/2608.10319 , https://codex.danielvaughan.com/2026/08/12/personalized-skills-coding-agents-generic-beats-personal-codex-cli-agents-md-skill-catalog-evidence/
- **[Analysis]** RePlEx's "Built" step is an LLM turning a Reel into a skill. That is precisely the *self-generated skill* case that shows no benefit. Its "Installed" step adds more context, which is the thing the bloat research says to cut. Its "project map" is a repo map, which the ETH study says did not help navigation. The product's natural output, *more stuff in your setup*, runs against the evidence. A "retire/replace" feature helps, but it turns the product into "delete half your config", which a free prompt can already do (see #9).

### #2. Platform absorption has largely already happened
- **[Fact]** Claude Code's official marketplace **auto-updates by default**, and third-party marketplaces can opt in. https://code.claude.com/docs/en/discover-plugins?m=1 , https://wmedia.es/en/tips/claude-code-plugin-update-automatically
- **[Fact]** Claude Code already **recommends plugins from project signals**. The Discover tab pins a plugin "suggested for this directory" or "suggested for terraform commands", and a session-start notification fires on a working-directory match. https://code.claude.com/docs/en/plugin-relevance
- **[Fact]** Anthropic ships `claude-automation-recommender` (in the claude-code-setup plugin, official marketplace). It inspects a codebase and recommends hooks, subagents, skills, plugins and MCP servers. https://smithery.ai/skills/anthropics/claude-automation-recommender , https://www.skills.sh/anthropics/claude-plugins-official/claude-automation-recommender
- **[Fact]** `/insights` analyses 30 days of sessions and proposes CLAUDE.md additions, custom skills and hooks. https://www.ssw.com.au/rules/use-claude-insights , https://blog.vincentqiao.com/en/posts/claude-code-insights/
- **[Fact]** Anthropic's skill-creator has a **benchmark mode, blind comparator agents for skill vs. no-skill A/B, and variance analysis**. That is RePlEx's "Tested vs current setup" step, for free. https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills
- **[Fact]** A 23 Nov 2026 report says Anthropic merged skills and connectors into a single Plugins store of more than 10,000 items. This is secondary reporting and the launch wording is unverified. https://alphasignal.ai/news/anthropic-merges-claude-s-skills-and-connectors-into-10-000-plugin-store
- **[Fact]** On 25 Nov 2026, Claude Code 2.1.332 added skills served from MCP servers (beta). Skills can now be delivered and updated remotely by a server. https://www.gradually.ai/en/changelogs/claude-code/ , https://releasebot.io/updates/anthropic/claude-code
- **[Fact]** GitHub Copilot Memory went **GA in October 2026**, with "Dreaming", which reflects on past sessions, in preview. https://github.blog/changelog/2026-10-28-github-intelligence-puts-your-code-context-and-history-to-work , https://docs.github.com/en/copilot/concepts/agents/copilot-memory
- **[Fact]** Codex (plugins since March 2026), Cursor (plugins since February 2026, manually reviewed), Kiro (one-click "powers") and Copilot (`gh skill update`) all have native install and update paths. https://siliconangle.com/2026/03/27/openai-introduces-plugins-codex-programming-assistant/ , https://cursor.com/docs/plugins , https://kiro.dev/docs/powers/ , https://cli.github.com/manual/gh_skill_update
- **[Analysis]** Every vendor's incentive is to own "your setup gets better automatically", because it is a retention lever. Anthropic has the telemetry (what users install, what fails) that RePlEx can never see.

### #3. The "Lab" cannot produce trustworthy per-user verdicts at a $10 to $20 price
- **[Fact]** Skill effects are noisy. With 3 runs per condition, negative cells are mostly sampling noise, per arXiv 2611.33943. Anthropic's own skill-creator sample output flags "high variance (50% ± 40%)". https://arxiv.org/html/2611.33943v1 , https://aws-samples.github.io/sample-apex-skills/docs/skills/skill-creator/references/schemas
- **[Fact]** Rankings transfer weakly across models, and per the web-dev study only about 1% of skill-project pairs gained on all four models. The 1% figure comes from secondary reporting of the paper. https://arxiv.org/html/2608.23067 , https://x.com/sermakarevich/status/2112198653469241856
- **[Fact]** Agentic task cost: in Artificial Analysis's May 2026 index, Claude Code with Opus 4.7 cost about **$4.10 per task**. HAL lists a Sonnet 4.5 SWE-bench Verified run at $463.90. https://dev.to/kunal_d6a8fea2309e1571ee7/ai-agent-cost-per-task-2026-token-budgets-break-even-math-1598 , https://artificialanalysis.ai/agents/coding-agents/claude-code , https://hal.cs.princeton.edu/swebench
- **[Estimate]** A minimal honest Lab test is 3 arms (baseline, candidate, length-matched placebo) × 3 runs × 10 tasks = 90 agent runs. At $0.50 to $4 per run, that is **about $45 to $360 per update, per project type, per model/harness**. Supporting 5 project types × 3 harnesses (Claude Code, Codex, Cursor) and re-running on every model release multiplies this by 15 or more. Ten updates a month comes to roughly $7k to $54k a month in eval compute before any revenue. **[Analysis]** Even then the central Lab result does not transfer to a given user's repo, which is the main finding of the web-dev paper. The "quick smoke test on the user's repo" is n=1 with no statistical power, and if it runs on the user's own subscription it burns their rate limits.
- **[Analysis]** This means the "Tested ✔" badge is either expensive or misleading. Selling a green check that the research says cannot be supported is a trust and liability problem.

### #4. Free, well-funded substitutes already cover the rest of the pipeline
- **[Fact]** skills.sh (Vercel) lists **more than 1 million skills and about 280M installs in 7 months**. It has `skills check` / `skills update`, and runs **automated security audits by Gen, Socket and Snyk covering more than 60k skills**, shown at install time. https://vercel.com/blog/state-of-agent-skills , https://www.mintlify.com/vercel-labs/skills/commands/check , https://vercel.com/changelog/automated-security-audits-now-available-for-skills-sh
- **[Fact]** Tessl has **$125M raised** (seed plus a $100M Series A led by Index). It runs a free registry with **Snyk security scores on every public skill**, plus review/eval/optimize tooling (`tessl eval run`, skill-optimizer: review → eval → improve). A Team plan costs about $100/month. https://rywalker.com/research/tessl , https://tessl.io/pricing , https://tessl.io/registry/tessl/skill-optimizer/files/skills/optimize-skill-performance/SKILL.md
- **[Fact]** Link-to-skill converters already exist and are mostly free: **Vid2Skill (YouTube *and Instagram Reels* → SKILL.md)**, Gemi-Team video-to-skill, youtube-to-skill (runs on your Claude subscription), source-to-skill (videos, papers, articles, repos), and Tube2skill (3 free per month). https://github.com/Kaiz404/Vid2Skill , https://github.com/Gemi-Team/video-to-skill , https://github.com/iamcrisb/youtube-to-skill , https://github.com/michalstrnadel/source-to-skill , https://tube2skill.com/
- **[Fact]** A "newsletter with an install button" also exists: flisk-sh/skill-news is an RSS feed of new Claude Code skills with a **weekly Claude Code popup to pick what to install**. https://github.com/flisk-sh/skill-news
- **[Fact]** Self-improving setup loops are widespread and free: claude-improve, the self-improving-agent plugins, and Warp's self-improvement loop. https://github.com/TerenceBristol/claude-improve , https://alirezarezvani.github.io/claude-skills/skills/engineering-team/self-improving-agent/ , https://www.warp.dev/blog/self-improvement-loop-for-skills
- **[Fact]** Codebase graph and memory MCPs already exist. Codebase-Memory has a paper reporting about 10× fewer tokens at 83% vs 92% answer quality, so it trades quality for tokens. CodeGraph also exists. YC S26 company Akon Labs builds GitNexus, a codebase knowledge graph for agents. https://arxiv.org/abs/2603.27277 , https://pantheon-org.github.io/agentic-context/analysis/deusdata-codebase-memory-mcp/ , https://www.extruct.ai/data-room/ycombinator-companies-s26/

### #5. The memory / knowledge-graph layer enters the most crowded corner of AI dev tools, and its main benefit is unproven on real tasks
*(Added scope. Full detail in Section 1b.)*
- **[Fact]** **Graphify Labs (YC S26)** is an open-source tool that turns code, docs, PDFs, images and video into a graph that coding assistants query. It has **108K+ GitHub stars** per its YC page, and a commercial air-gapped tier. https://www.ycombinator.com/companies/graphify-labs , https://github.com/Graphify-Labs/graphify
- **[Fact]** Every major vendor now ships its own memory. Claude Code **auto memory is on by default**, with an "Auto Dream" consolidation preview. Codex has local memories. **Copilot Memory is GA** and checks citations before reuse. ChatGPT has "Dreaming V3". **Entire raised a $60M seed** for Checkpoints, which stores every agent session transcript in git. https://code.claude.com/docs/en/memory , https://learn.chatgpt.com/docs/customization/memories , https://docs.github.com/en/copilot/concepts/agents/copilot-memory , https://openai.com/index/chatgpt-memory-dreaming , https://techcrunch.com/2026/02/10/former-github-ceo-raises-record-60m-dev-tool-seed-round-at-300m-valuation/
- **[Fact]** Token-savings claims are mostly self-reported, structural-query numbers:
  - Graphify's "71.5×" is **per query on a 52-file mixed corpus** and has no independent benchmark.
  - CodeGraph's 62% is unreproduced.
  - claude-context's 40% comes from the vendor.
  - In Codebase-Memory's own paper, 10× fewer tokens came with **lower answer quality (83% vs 92%)**.
  - A preprint found a language server **increases** tokens for capable models on symbol localization, and saves (~26%) only for the weakest model.
  - The ETH study found architecture overviews did not speed up file location.

  https://www.mindstudio.ai/blog/graphify-claude-code-knowledge-graph-large-codebase-70x , https://arxiv.org/abs/2603.27277 , https://arxiv.org/abs/2608.13568 , https://rywalker.com/research/claude-context , https://infoq.com/news/2026/03/agents-context-file-value-review/
- **[Fact]** Stale context is actively harmful. With a stale instruction file, agents followed the stale file in **90.1% of choices** (Claude Code 86.4%) and the actual code in only 4.2%. **23% of 356 public repos** had stale code references in their instruction files. https://arxiv.org/html/2610.30571 , https://arxiv.org/pdf/2611.09802
- **[Analysis]** A RePlEx-hosted graph has three problems. It is a second copy of the truth that drifts from the code. Agents will over-trust it. And it requires holding users' source code on a solo founder's Supabase. It competes against free, local, vendor-native memory plus a YC company with 100K stars. The complexity slider (plain-English view up to Obsidian-level detail) is two different products for two different buyers.

### #6. Willingness to pay is weak and churn is structurally high
- **[Fact]** Paid skill marketplaces show little demand. A May 2026 analysis says "almost nobody monetizes a skill directly". SkillHQ's sample listings showed **0 sales**. Anthropic's marketplace is free-only. https://getknack.ai/blog/claude-skills-marketplace , https://skillhq.dev/ , https://www.agent37.com/blog/monetize-claude-code-skills
- **[Fact]** GPT Store revenue sharing never broadly materialized. Only a few invited US creators joined a pilot. https://tech.slashdot.org/story/24/10/11/1033247/openais-gpt-store-has-left-some-developers-in-the-lurch , https://community.openai.com/t/is-revenue-sharing-dead-q1-2024-long-over-no-revenue-sharing-news/804196
- **[Fact]** RevenueCat 2026: AI apps churn about **30% faster**, with **annual retention of 21.1% vs 30.7%** for non-AI apps and refund rates 20% higher. https://techcrunch.com/2026/03/10/ai-powered-apps-struggle-with-long-term-retention-new-report-shows , https://www.revenuecat.com/blog/growth/ai-app-retention-study
- **[Fact]** Employers pay for most AI coding tool spend, and the cost trajectory is "generally seen as unsustainable" by respondents. https://newsletter.pragmaticengineer.com/p/the-impact-of-ai-on-software-engineers-2026
- **[Analysis]** The target user already pays Anthropic $20 to $200 a month. Asking them for another $10 to $20 for "updates to the thing I already pay for", which the vendor already ships, is a hard sell. Teams, who do pay, will go to Tessl or the vendor's org marketplace.

### #7. Security and privacy: you become the liability and the attack target
- **[Fact]** 157 malicious skills were found among 98,380, and **one industrial actor accounted for 54.1%** of them through brand impersonation (arXiv 2602.06547). Snyk ToxicSkills: 13.4% of about 4k skills had critical issues, and 76 were confirmed malicious. https://arxiv.org/abs/2602.06547 , https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/
- **[Fact]** OpenAI says prompt injection is "unlikely to ever be fully solved", and the UK NCSC says it "may never be totally mitigated". https://techcrunch.com/2025/12/22/openai-says-ai-browsers-may-always-be-vulnerable-to-prompt-injection-attacks/ , https://venturebeat.com/security/openai-admits-that-prompt-injection-is-here-to-stay
- **[Analysis]** RePlEx would ingest *adversarial-by-default* content (social media), have an LLM rewrite it into executable instructions, and **one-click install it with the user's permissions into their repo and config**. A "Safety check ✔" stamp cannot be guaranteed. A solo founder's update channel with write access to thousands of setups is a high-value supply-chain target: compromise RePlEx once and you compromise everyone. Vercel, Tessl and Snyk do this with security teams. You would not have one.
- **[Analysis]** The memory layer adds a second exposure: hosting users' source code and derived graphs. The market expects local-first, and a breach would end the company. See Section 1b. https://www.axios.com/2026/03/31/anthropic-leaked-source-code-ai

### #8. The sources are low quality and legally grey, and the "pain" is thinner than the comments suggest
- **[Fact]** Instagram's terms prohibit "collecting information in an automated way without our express permission". Meta says it has teams that detect and block scraping. https://help.instagram.com/581066165581870 , https://help.instagram.com/740480200552298
- **[Fact]** *Meta v. Bright Data* (N.D. Cal., 2024) held only that **logged-out** scraping of public data did not breach the terms. Logged-in scraping stays exposed. https://techcrunch.com/2024/01/24/court-rules-in-favor-of-a-web-scraper-bright-data-which-meta-had-used-and-then-sued , https://www.mediapost.com/publications/article/392920/judge-sides-against-meta-in-battle-over-scraping-p.html
- **[Fact]** Instagram reel downloaders typically need **the user's logged-in browser cookies** for yt-dlp. https://creativeclaw.co/claude/watch-videos/ , https://raw.githubusercontent.com/bradautomates/claude-video/main/README.md
- **[Fact]** TikTok's terms (updated May 2026) prohibit automated extraction without written approval from TikTok USDS JV. YouTube's terms bar automated access and downloading without permission. https://conductatlas.com/platform/tiktok/tiktok-terms-of-service/prohibition-on-scraping-and-data-extraction/ , https://www.youtube.com/terms
- **[Fact]** Copyright does not protect "ideas, procedures, processes, systems, methods of operation" (17 U.S.C. §102(b)), but the expression (a transcript or verbatim wording) is protected. https://www.ce9.uscourts.gov/jury-instructions/civil/chapter-16/17-4-copyright-subject-matter-ideas-and-expression-17-u-s-c-102-b/ , https://www.govinfo.gov/content/pkg/USCODE-2024-title17/html/USCODE-2024-title17-chap1-sec102.htm
- **[Analysis]** Turning a tip into a skill is probably fine on copyright as long as you don't republish transcripts. Building a server-side pipeline that pulls Reels and TikToks at scale, especially with users' cookies, breaches platform terms and invites blocking. The defensible version is "user pastes text or uploads the file", which is exactly what people already do with Claude for free.
- **[Fact]** AI-tip social content is heavily hype-driven and sponsor-driven. No rigorous accuracy audit was found. https://www.tomsguide.com/ai/if-this-22-year-old-made-usd400-000-over-the-weekend-why-cant-i-inside-the-fake-ai-entrepreneur-boom , https://dev.to/deepak_mishra_35863517037/5-dangerous-lies-behind-viral-ai-coding-demos-that-break-in-production-160m
- **[Analysis]** Garbage in means expensive Lab cycles spent mostly on rejecting junk. The "is it real?" verdict is an LLM opinion unless it is backed by the Lab, and per #3 that is costly and noisy.
- **[Fact]** Gemini analyses public YouTube links natively. Claude and ChatGPT do not open Reels or TikToks natively, but free MCP connectors, Chrome extensions and skills fill the gap (YouTube transcript MCPs, claude-video `/watch`, Instagram Reels skills). https://www.tomsguide.com/ai/google-gemini-will-now-watch-youtube-videos-for-you-heres-how-it-works , https://mcpservers.org/servers/youtube-transcript-ai-mcp , https://chromewebstore.google.com/detail/ahpgnigecmajdggfecogimmdlmlchgko , https://discoveraiskills.com/skills/instagram-reels
- **[Analysis]** "I can't wait to tell Claude about this" is impulse engagement, not proof of intent to pay. Most of those tips are vague ("use plan mode", "add a CLAUDE.md"). The actionable fraction is small, and the research says the benefit of acting on them is often zero or negative. You'd be monetising FOMO, which is exactly the retention profile RevenueCat measures as poor.

### #9. Model churn makes "best practice" a moving target, and the vendor is its authority
- **[Fact]** OpenAI told developers to **revisit and trim their skills, AGENTS.md and prompts for GPT-6 Astra**, because scaffolding written for older models "can now stunt its performance". A developer replied that redoing instructions and skills "at least 3x this year" is unreasonable. https://x.com/OpenAIDevs/status/2098480213244117065 , https://pasqualepillitteri.it/en/news/15789/gpt-6-astra-prompts-fewer-rules-openai , https://aiweekly.co/alerts/openai-tells-devs-to-trim-skills-prompts-for-gpt-6-astra
- **[Fact]** Addy Osmani (Aug 2026): agent config goes stale as models improve. Re-audit after every model upgrade and delete what the agent can discover itself. In a 100-file study, 91 of 100 AGENTS.md files had at least one smell. https://addyosmani.com/blog/audit-your-agent-files/ , https://www.thoughtworks.com/en-sg/radar/techniques/agent-instruction-bloat
- **[Fact]** Claude Code shipped 2.1.317 through 2.1.332 in November 2026 alone. https://claudexia.tech/blog/claude-code-novoe-v-noyabre-2026 , https://www.gradually.ai/en/changelogs/claude-code/
- **[Analysis]** The most valuable "update" each cycle is the vendor's own migration guidance, and the vendor publishes it for free on day one. The treadmill raises RePlEx's costs (re-run the Lab per model) without creating a moat.

### #10. Scope is about eight products for one founder
- **[Analysis]** The feature list covers a news aggregator, a link transcriber, a hype classifier, a malicious-skill/secret scanner, an eval Lab across project types and models, a one-click installer for multiple harnesses with undo, a skill-creator interview tool, a hosted codebase knowledge graph and memory layer with a complexity slider, a dead-code and hallucination checker, and a newsletter. Each of these has a funded or vendor-backed incumbent (Tessl, Vercel/skills.sh, Snyk/Socket, Anthropic skill-creator, Codebase-Memory/GitNexus, the newsletters). A solo Next.js/Supabase founder cannot keep up with 3+ harness formats, weekly release cadences and security response at once.
- **[Fact]** Even the vendor's own auto-update for third-party marketplaces has had repeated bugs ("fetches but doesn't pull", "doesn't re-install"). https://claudeissues.com/issue/49410-marketplace-auto-update-fetches-but-doesnt-pull-so-plugin-updates-never-apply , https://claudeissues.com/issue/61854-bug-autoupdate-true-on-extraknownmarketplaces-does-not-re-install-plugins

---

## 1b. The memory / knowledge-graph layer, grilled

**The proposal:** connect a repo, and RePlEx builds and keeps its own knowledge graph of it. A complexity slider runs from a plain-English view for non-technical users to an Obsidian-level graph for advanced ones. The same graph is the memory for new chats and agents, which query it over MCP instead of re-reading the repo and chat history, to save tokens.

### Who already does this
| Name | Overlap | Pricing / traction (verifiable) | Threat |
|---|---|---|---|
| **Claude Code auto memory + CLAUDE.md + Auto Dream** | Native cross-session memory per project, on by default; consolidation preview | Included. MEMORY.md loads first ~200 lines/25KB. [docs](https://code.claude.com/docs/en/memory), [guide](https://zenn.dev/zenchaine/articles/claude-code-auto-memory-guide?locale=en) | **Critical** (default-on, zero setup) |
| **Graphify / Graphify Labs (YC S26)** | Repo → queryable knowledge graph for Claude Code/Cursor; Obsidian export guides | OSS, 108K+ stars; commercial self-hosted tier. Dealroom lists a $125k seed. [YC](https://www.ycombinator.com/companies/graphify-labs), [Dealroom](https://app.dealroom.co/companies/graphify_labs_yc_s26) | **Critical** (exactly this feature, free, viral) |
| **DeepWiki + DeepWiki MCP (Cognition)** | Auto-generated wiki and diagrams per repo; MCP for agents | Free for public repos, no auth; private via a Devin account (Pro $20/mo). [Cognition](https://cognition.ai/blog/deepwiki-mcp-server), [Devin plans](https://www.cognition.ai/blog/new-self-serve-plans-for-devin) | High |
| **CodeBoarding** | Interactive architecture diagrams (Mermaid), drill-down, VS Code extension, GitHub Action on every push. Code goes only to your own LLM provider | OSS, about 1–2.5K stars. [PyPI](https://pypi.org/project/codeboarding/), [DEV](https://dev.to/brovatten/codeboarding-interactive-diagrams-of-code-2bbe) | High for the "plain-English map" end |
| **Augment Context Engine MCP** | Semantic codebase context for any MCP agent | GA 6 Feb 2026; credit-priced, pricing in flux. [changelog](https://www.augmentcode.com/changelog/context-engine-mcp-in-ga), [SiliconANGLE](https://siliconangle.com/2026/02/06/augment-code-makes-semantic-coding-capability-available-ai-agent/) | High (paid, funded) |
| **Sourcegraph (+Amp)** | Code graph and search as agent context; "works with Claude Code, Cursor, Codex" | Enterprise from about $16K/yr (aggregator). [pricing](https://sourcegraph.com/docs/pricing), [Unblocked](https://getunblocked.com/blog/sourcegraph-alternatives/) | Medium (enterprise) |
| **Greptile** | Full-repo call graph (used for review) | About $30/dev/mo. [DEV review](https://dev.to/jovan_chan_9500711396d4e6/greptile-review-2026-82-bug-catch-rate-the-1review-trap-and-who-should-pay-30month-4jao), [Sacra](https://sacra.com/research/greptile) | Medium |
| **Codebase-Memory, CodeGraph, Serena, claude-context (Zilliz), GitNexus (Akon Labs, YC S26)** | Graph, LSP or vector context over MCP | OSS / free. [arXiv 2603.27277](https://arxiv.org/abs/2603.27277), [Serena analysis](https://pantheon-org.github.io/agentic-context/analysis/oraios-serena/), [claude-context](https://rywalker.com/research/claude-context) | High (free, drop-in) |
| **GitHub Copilot Memory** | Repo facts with code citations, validated before reuse; Dreaming preview | GA on paid Copilot, Oct 2026. [docs](https://docs.github.com/en/copilot/concepts/agents/copilot-memory) | High |
| **Codex memories / ChatGPT memory (Dreaming V3)** | Local cross-session memory, secret redaction | Included; Codex memories off by default. [OpenAI](https://learn.chatgpt.com/docs/customization/memories), [Dreaming](https://openai.com/index/chatgpt-memory-dreaming) | Medium-High |
| **Cursor memories / rules** | Was auto-generated memories; reportedly removed in 2.1 in favour of rules/skills | [Supermemory guide](https://supermemory.ai/guides/cursor-long-term-memory/), [forum](https://forum.cursor.com/t/why-were-generate-cursor-rules-removed/140847.md) | Low-Medium (and a warning: a vendor tried auto-memory and pulled back) |
| **Windsurf/Devin memories** | Auto memories now being deprecated for skills/rules in the new Devin Local agent | [docs](https://docs.devin.ai/desktop/cascade/memories) | Low (same warning) |
| **Entire Checkpoints** | Session transcripts, prompts, tool calls stored per commit in git; Entire Blame | $60M seed at $300M valuation; OSS CLI. [TechCrunch](https://techcrunch.com/2026/02/10/former-github-ceo-raises-record-60m-dev-tool-seed-round-at-300m-valuation/), [GitHub](https://github.com/entireio/cli) | High for "chat history as memory" |
| **Mem0, Zep/Graphiti, Letta (Letta Code)** | General agent memory and temporal knowledge graphs; Letta has a memory-first coding agent | Mem0 $24M (YC, Peak XV); Letta $10M seed. [TechCrunch](https://techcrunch.com/2025/10/28/mem0-raises-24m-from-yc-peak-xv-and-basis-set-to-build-the-memory-layer-for-ai-apps), [Atlan](https://atlan.com/know/best-ai-agent-memory-frameworks-2026/) | Medium (infra, not consumer) |
| **Obsidian + MCP setups** | Vault as second brain; graph view; Graphify pairing; vault-pkm plugin with 20 MCP tools | Free DIY guides. [claude-code-memory-setup](https://github.com/lucasrosati/claude-code-memory-setup), [morphllm](https://www.morphllm.com/obsidian-mcp-server) | Medium (the "Obsidian-level" end already exists for free) |

### Why it probably fails
1. **Token savings on real tasks are unproven; on structural Q&A they are real but come with a quality cost.**
   - **[Fact]** Codebase-Memory: about 10× fewer tokens and 2.1× fewer tool calls, but 83% vs 92% answer quality against a file-exploring agent. That was on *questions about code*, not on completing changes. https://arxiv.org/abs/2603.27277
   - **[Fact]** The LSP-vs-grep preprint: semantic tooling increased tokens for capable models on symbol localization, and saved about 26% only for Haiku 4.5. https://arxiv.org/abs/2608.13568 , https://github.com/agentconnect-md/lsp-vs-grep-token-study
   - **[Fact]** Independent reviews say the "99%" and "70×" headlines rely on grep-everything baselines. Against optimized reads, realistic savings are 60–85% or 8–12×. https://dev.to/andrew-ooo/codebase-memory-mcp-review-99-fewer-tokens-for-ai-agents-4789 , https://pantheon-org.github.io/agentic-context/analysis/deusdata-codebase-memory-mcp/
   - **[Fact]** Counterpoint: FlowPlan (arXiv 2611.13241), a graph-guided planning approach, reported 0.32–0.47× baseline tokens on SWE-bench Verified/Pro with Haiku 4.5. So graph-guided navigation *can* save tokens on real tasks in a research harness. Resolution rates were not visible in the snippets. https://arxiv.org/html/2611.13241
   - **[Analysis]** For the founder's target users (small Next.js/Supabase apps), the repo often fits in a few file reads, and frontier agents already navigate with grep/LSP. The savings are largest on big monorepos, which belong to enterprises that will buy Sourcegraph or Augment, or self-host Graphify.
2. **A stale graph is worse than no graph.**
   - **[Fact]** Agents follow stale instruction files over the actual code about 90% of the time unless explicitly told that the code wins. https://arxiv.org/html/2610.30571
   - **[Fact]** Stale retrieved context is "an active hazard rather than an ordinary retrieval miss". https://arxiv.org/pdf/2605.14478
   - **[Fact]** The bar incumbents set is Copilot Memory, which stores citations and re-validates them against the current code before use, with expiry. https://docs.github.com/en/copilot/concepts/agents/copilot-memory
   - **[Analysis]** RePlEx would need per-commit incremental re-indexing, citation validation and conflict resolution with the agent's own auto memory (two memories disagreeing). Every one of these is a hard infrastructure problem for a solo founder.
3. **Privacy and storage of user repos.**
   - **[Analysis]** A hosted graph means RePlEx stores derived (and likely raw) source code. That triggers SOC 2 and security-questionnaire expectations for anyone with an employer, and makes RePlEx a breach target.
   - **[Fact]** Even well-funded AI coding vendors have had 2026 incidents: Anthropic's Claude Code source-map leak (no customer data), and a reported Cursor supply-chain breach involving source code exfiltration via a third-party AI provider. The Cursor report is single-source and unverified. https://www.axios.com/2026/03/31/anthropic-leaked-source-code-ai , https://aviatrix.ai/threat-research-center/cursor-security-breach-malicious-claude-code-extension-2026/
   - **[Fact]** Competitors market around this concern. CodeBoarding sends code only to *your* model provider, Graphify offers air-gapped on-prem, and Codex memories redact secrets and stay local. https://pypi.org/project/codeboarding/ , https://www.ycombinator.com/companies/graphify-labs , https://learn.chatgpt.com/docs/customization/memories
   - **[Analysis]** Local-first is the market expectation. A cloud graph is a negative differentiator.
4. **Vendors have been pulling back from auto-memory.**
   - **[Fact]** Cursor removed auto-generated Memories (reportedly in 2.1). Windsurf/Devin is deprecating memories in favour of skills/rules. https://supermemory.ai/guides/cursor-long-term-memory/ , https://docs.devin.ai/desktop/cascade/memories
   - **[Analysis]** Companies with far more telemetry than RePlEx found that automatically generated memory was not worth its cost or confusion.
5. **The slider is two products.**
   - **[Analysis]** "Explain my app to a non-technical founder" is a docs/onboarding product (DeepWiki, CodeBoarding). "Token-saving memory for agents" is an infrastructure product (Graphify, Augment, Serena). They have different buyers, accuracy needs and UI. Building both, plus the original RePlEx pipeline, is the scope problem in #10, made worse.

### Unit economics of the graph [Estimate]
- Initial LLM-summarised index of a 2,000-file repo, at ~3k input tokens and ~300 output tokens per file, on Sonnet 5 ($2/$10 per MTok): ~6M input plus ~0.6M output, about **$18 per full index**. Under about $3 with a Haiku-class model.
- Incremental re-index on each commit is cheap per commit but runs continuously, because the graph is only useful if it is fresh.
- Every MCP query also costs agent tokens, and the user's agent would read the graph *in addition to* its own memory.
- Pricing basis: https://platform.claude.com/docs/en/about-claude/pricing

### Memory-layer kill criteria
- On at least 50 *real change tasks* (not Q&A) across at least 10 user repos of the target size, graph-backed sessions must show **≥30% fewer total tokens at an equal or better pass rate** than stock Claude Code with auto memory on. If they don't, drop the token-saving claim.
- With adversarial staleness tests (the graph lagging N commits behind), the agent must not act on stale graph facts. This needs citation validation as in Copilot Memory.
- **Local-first by default**: the graph is built and stored on the user's machine or in their own repo, and nothing is uploaded without opt-in.
- If Graphify or DeepWiki already satisfies 80% of a test group, drop the agent-memory end and keep only the plain-English explainer for non-technical users, if that segment shows willingness to pay.

---

## 2. Competitor / substitute table

| Name | Overlap with RePlEx | Pricing / traction (verifiable) | Threat |
|---|---|---|---|
| **Anthropic Claude Code** (plugin marketplace, auto-update, plugin-relevance, claude-automation-recommender, /insights, skill-creator evals, unified Plugins store) | Auto-update, project-based recommendations, setup recommender, skill creation + A/B vs. baseline | Included with Claude plans. About 39% of professional devs used Claude Code at work (JetBrains, mid-2026). Official marketplace about 314 plugins (Sep 2026). [JetBrains](https://blog.jetbrains.com/research/2026/08/ai-coding-agent-adoption-2026/), [systemprompt](https://systemprompt.io/guides/getting-started-anthropic-marketplace) | **Critical** |
| **Vercel skills.sh / `npx skills`** | Discovery, leaderboard, `check`/`update`, security audits at install | Free. More than 1M skills, about 280M installs. Audits cover more than 60k skills. [Vercel](https://vercel.com/blog/state-of-agent-skills) | **High** |
| **Tessl** | Registry quality/impact scores, Snyk security scores, eval + optimize loop | Free registry. Team plan about $100/mo. $125M raised. [Tessl pricing](https://tessl.io/pricing), [rywalker](https://rywalker.com/research/tessl) | **High** (teams) |
| **GitHub Copilot** (Agent Skills, `gh skill update`, Copilot Memory GA, Dreaming) | Skill install/update, self-learning repo memory | Paid Copilot plans. Memory GA Oct 2026. [GitHub](https://github.blog/changelog/2026-10-28-github-intelligence-puts-your-code-context-and-history-to-work) | High |
| **OpenAI Codex** (plugins directory, skills, AGENTS.md drift-check automations, migration guidance) | Plugin directory; official "revisit your skills" guidance per model | Bundled with ChatGPT. Plugins since Mar 2026. [SiliconANGLE](https://siliconangle.com/2026/03/27/openai-introduces-plugins-codex-programming-assistant/), [OpenAI docs](https://developers.openai.com/codex/concepts/customization) | High |
| **Cursor** (plugins marketplace, rules, cursor.directory) | Curated, manually reviewed plugins; rules | Plugins since Feb 2026. [Cursor](https://cursor.com/docs/plugins) | Medium |
| **Kiro** (powers, steering) | One-click capability packs that auto-activate on keywords | Free tier/AWS. [Kiro](https://kiro.dev/docs/powers/) | Medium |
| **Vid2Skill / video-to-skill / youtube-to-skill / source-to-skill / Tube2skill** | Link (incl. Instagram Reels) → SKILL.md | Mostly free/OSS. Tube2skill 3 free/mo. [Vid2Skill](https://github.com/Kaiz404/Vid2Skill), [Tube2skill](https://tube2skill.com/) | High (for the "paste a link" wedge) |
| **flisk-sh/skill-news** | Weekly new-skill feed with an install picker inside Claude Code | Free/OSS. [GitHub](https://github.com/flisk-sh/skill-news) | Medium (proves the newsletter-install idea is trivially cloneable) |
| **claude-improve, self-improving-agent, slagent, Warp loop** | Session-driven setup improvement | Free/OSS. [claude-improve](https://github.com/TerenceBristol/claude-improve) | Medium |
| **pleaseai plugins** | Scans deps → recommends matching plugins | Free. [Tessl listing](https://tessl.io/registry/pleaseai/please-plugins/skills) | Low-Medium |
| **Codebase-Memory, CodeGraph, Serena, DeepWiki MCP, GitNexus (Akon Labs, YC S26)** | "Project map" / knowledge graph to cut tokens | Mostly free/OSS. GitNexus is VC-backed. [arXiv 2603.27277](https://arxiv.org/abs/2603.27277), [Extruct S26](https://www.extruct.ai/data-room/ycombinator-companies-s26/) | Medium |
| **Snyk / Socket / Gen Agent Trust Hub** | Malicious-skill scanning | Bundled into skills.sh and Tessl. [Vercel changelog](https://vercel.com/changelog/automated-security-audits-now-available-for-skills-sh) | Medium (they own "safe install") |
| **Memory / knowledge-graph layer**: Graphify (YC S26), DeepWiki MCP, CodeBoarding, Augment Context Engine, Sourcegraph, Greptile, Serena, claude-context, Codebase-Memory, CodeGraph, Copilot Memory, Claude auto memory, Codex/ChatGPT memory, Entire Checkpoints, Mem0/Zep/Letta, Obsidian+MCP | Repo graph, plain-English map, cross-session memory, token-saving context over MCP | See the full table in Section 1b. Graphify 108K+ stars; Entire $60M seed; Mem0 $24M; Augment GA Feb 2026 | **Critical** (layer is saturated) |
| **Skillsync, Mirrors (YC 2026)** | "Skills as a service" / controlling what agents are told | Self-reported YC listings. [Pinggy YC breakdown](https://pinggy.io/blog/what_yc_is_funding_in_2026/), [YC devtools](https://www.ycombinator.com/companies/industry/developer-tools) | Unknown, watch |
| **Paid skill marketplaces** (SkillHQ, Agensi) | Selling skills | SkillHQ listings showed 0 sales. [SkillHQ](https://skillhq.dev/) | Low (and a negative signal for WTP) |
| **AI newsletters** (TLDR AI, The Rundown, Ben's Bites, etc.) | Free news layer | Sponsorship-funded; free to reader. [Ben's Bites](https://bensbites.com/p/ads-in-your-chats) | Medium (they own the attention) |

---

## 3. The single most dangerous competitor / platform risk

**Anthropic itself.** Claude Code already ships, for free and inside the tool:
- default-on auto-update for official plugins,
- **project-signal plugin recommendations** (plugin-relevance),
- an official **automation recommender** that reads your codebase and suggests hooks, skills, plugins and MCPs,
- `/insights`, which proposes CLAUDE.md, skill and hook changes from your own usage,
- **skill-creator with blind A/B comparators vs. baseline and variance analysis**,
- and, as of Nov 2026, MCP-delivered skills and a reported unified 10k-item Plugins store.

**[Analysis]** That covers Found (partially), Understood, Built, Tested and Installed, the auto-update loop, and personalisation by project. Anthropic also has the private telemetry to know which plugins actually help, which RePlEx cannot get. One feature release, say "Claude now suggests setup changes from the latest Anthropic best practices", would make the paid tier redundant overnight for the founder's core audience. A secondary danger: model vendors (OpenAI's GPT-6 Astra guidance) publish the authoritative "what to change for this model" on day one, for free.

**For the memory layer specifically:** the most dangerous risk is the same platform. Claude Code auto memory is on by default and Auto Dream consolidation is in preview, so every user already has native, local, zero-setup memory. The most dangerous *startup* is **Graphify Labs (YC S26)**: free, open source, 108K+ stars, already the go-to "knowledge graph for Claude Code" with Obsidian guides, plus an enterprise air-gapped tier. https://code.claude.com/docs/en/memory , https://www.ycombinator.com/companies/graphify-labs

---

## 4. Kill criteria: what would have to be true for this to survive

If any of these fails inside about 8 to 10 weeks of building, stop or pivot.

1. **Measurable lift on real repos.** On at least 20 real user repos (not your own), RePlEx-installed changes must beat **both** the unchanged setup and a length-matched placebo with statistical significance, on repo-specific tasks or on correction/retry rate. Target **≥5pp pass-rate lift or ≥20% fewer user corrections**. If it can't beat the placebo, the core product is a placebo. (Based on #1 and #3.)
2. **Net-negative config is the actual product.** If the data show that *removing* or *trimming* items helps more than adding them, which is what the research predicts, be prepared to become "the config linter/trimmer". Then check that this isn't already a single prompt or `/insights` away.
3. **Eval unit cost.** Fully loaded Lab plus per-user smoke-test cost must be **under about 30% of ARPU** (under about $3 to $6 per user per month) while supporting at least 2 harnesses and re-running on each model release.
4. **Paying intent before building.** From a waitlist or landing page, **≥5% of signed-up free users pre-pay or convert** within 30 days, and **month-2 retention ≥60%** of payers. RevenueCat's AI medians say you will probably fall short of this unless the value is concrete.
5. **A wedge the vendors won't build.** Find one segment where cross-vendor, opinionated curation matters *and* someone else pays: for example, team/org config governance across Claude, Codex and Cursor, or agencies managing many client repos. A consumer "keep me updated" tier on top of a vendor that already auto-updates is not that wedge.
6. **Legally clean ingestion.** The product works with **user-supplied text, files or public pages only**: no server-side logged-in scraping of Instagram or TikTok, and no republished transcripts.
7. **Security posture you can afford.** Signed updates, a sandboxed install with diff preview and undo, no auto-install without review, and reliance on Snyk/Socket/Gen rather than a home-grown "safety check" claim. If you can't staff incident response, don't ship auto-install.
8. **Platform-risk tripwire.** If Anthropic ships "recommended setup changes" or best-practice updates inside Claude Code (an extension of plugin-relevance, /insights or the recommender), the consumer tier dies. Have the B2B wedge ready before that happens.
9. **Memory layer earns its place on real tasks, stays fresh, and stays local.** See the memory-layer kill criteria in Section 1b: ≥30% fewer total tokens at an equal or better pass rate on ≥50 real change tasks against stock Claude Code with auto memory, no stale-fact actions under lag tests, and local-first storage. Otherwise cut it, or keep only the plain-English explainer if non-technical users will pay for it.

---

## 5. Unit-economics sketch (all estimates unless marked)

| Item | Basis | Estimate |
|---|---|---|
| Transcribe a 60s Reel | **[Fact]** gpt-4o-mini-transcribe ≈ $0.003/min (third-party calc) [economize](https://www.economize.cloud/resources/open-ai/pricing/gpt-4o-mini-transcribe/) | ~$0.003 |
| Breakdown card (fetch + reason + compare to user setup, ~20–50k tokens) | **[Fact]** Sonnet 5 at $2/$10 per MTok [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) | ~$0.05–$0.30 per item per user (personalised) |
| Lab test per update (3 arms × 3 runs × 10 tasks) | **[Fact]** ~$4.10/task for Claude Code+Opus (AA index); cheaper models much less | $45–$360 per update/project-type/model |
| Lab across 5 project types × 3 harnesses, 10 updates/mo | multiplication | ~$7k–$54k/mo |
| Per-user repo smoke test | 1–3 agent runs | $0.50–$12 per install, or it burns the user's own subscription limits |
| Knowledge-graph index (2,000-file repo) | ~6M in / 0.6M out tokens on Sonnet 5 | ~$18 per full index (~$3 on a Haiku-class model), plus continuous per-commit re-indexing |
| Revenue | $15/mo × N users; **[Fact]** AI-app annual retention ~21% | Need roughly 500–3,600 paying users just to cover Lab compute at the ranges above |

**[Analysis]** Personalised breakdown cards and per-user smoke tests scale with usage, and the Lab scales with model and harness churn. Neither falls with scale the way a newsletter does.

---

## 6. Things the prior research got right, wrong, or incompletely

- Right: SkillsBench +16.2pp curated / −1.3pp self-generated; malicious-skill numbers (157 of 98,380; Snyk 13.4% critical); Matt Pocock/Superpowers etc. are free.
- **Extend:** SkillsBench's SE-domain lift is only +4.5pp, and a reanalysis attributes about 17% of the lift to grader leakage. **The web-dev benchmark is net-negative**, which matters most for a Next.js-first founder. ETH says LLM-generated context files hurt. Personalised skills ≈ generic or worse.
- **New:** Anthropic plugin-relevance (project-signal recommendations), claude-automation-recommender, skill-creator A/B evals, MCP-delivered skills (Nov 2026), Copilot Memory GA, skills.sh audits plus `check`/`update`, Vid2Skill (Instagram Reels → skill), skill-news (weekly install popup), OpenAI's "trim your skills for GPT-6 Astra" guidance.
- Unverified: the claim that "Claude Marketplace (Sep 2026) has no paid listings" was only partly corroborated. One source says Anthropic's marketplace is free-only as of May 2026 ([Knack](https://getknack.ai/blog/claude-skills-marketplace)).

---

## 7. Source URLs

Platform / vendor
- https://code.claude.com/docs/en/plugin-relevance
- https://code.claude.com/docs/en/discover-plugins?m=1
- https://wmedia.es/en/tips/claude-code-plugin-update-automatically
- https://claudeissues.com/issue/49410-marketplace-auto-update-fetches-but-doesnt-pull-so-plugin-updates-never-apply
- https://claudeissues.com/issue/61854-bug-autoupdate-true-on-extraknownmarketplaces-does-not-re-install-plugins
- https://claudeissues.com/issue/31001-feature-contextual-skill-recommendations
- https://smithery.ai/skills/anthropics/claude-automation-recommender
- https://www.skills.sh/anthropics/claude-plugins-official/claude-automation-recommender
- https://www.ssw.com.au/rules/use-claude-insights
- https://blog.vincentqiao.com/en/posts/claude-code-insights/
- https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills
- https://aws-samples.github.io/sample-apex-skills/docs/skills/skill-creator/references/schemas
- https://alphasignal.ai/news/anthropic-merges-claude-s-skills-and-connectors-into-10-000-plugin-store
- https://systemprompt.io/guides/getting-started-anthropic-marketplace
- https://www.gradually.ai/en/changelogs/claude-code/
- https://releasebot.io/updates/anthropic/claude-code
- https://claudexia.tech/blog/claude-code-novoe-v-noyabre-2026
- https://siliconangle.com/2026/03/27/openai-introduces-plugins-codex-programming-assistant/
- https://developers.openai.com/codex/plugins/build/
- https://developers.openai.com/codex/concepts/customization
- https://x.com/OpenAIDevs/status/2098480213244117065
- https://pasqualepillitteri.it/en/news/15789/gpt-6-astra-prompts-fewer-rules-openai
- https://aiweekly.co/alerts/openai-tells-devs-to-trim-skills-prompts-for-gpt-6-astra
- https://cursor.com/docs/plugins
- https://forum.cursor.com/t/why-were-generate-cursor-rules-removed/140847.md
- https://kiro.dev/docs/powers/
- https://docs.devin.ai/desktop/cascade/memories
- https://github.blog/changelog/2025-12-18-github-copilot-now-supports-agent-skills/
- https://cli.github.com/manual/gh_skill_update
- https://github.blog/changelog/2026-10-28-github-intelligence-puts-your-code-context-and-history-to-work
- https://docs.github.com/en/copilot/concepts/agents/copilot-memory

Registries / competitors
- https://vercel.com/blog/state-of-agent-skills
- https://vercel.com/changelog/automated-security-audits-now-available-for-skills-sh
- https://www.mintlify.com/vercel-labs/skills/commands/check
- https://rywalker.com/research/skills-sh
- https://tessl.io/pricing
- https://rywalker.com/research/tessl
- https://tessl.io/blog/skills-are-software-and-they-need-a-lifecycle-introducing-skills-on-tessl/
- https://tessl.io/registry/tessl/skill-optimizer/files/skills/optimize-skill-performance/SKILL.md
- https://tessl.io/registry/pleaseai/please-plugins/skills
- https://www.skills.sh/site/smithery.ai
- https://github.com/Kaiz404/Vid2Skill
- https://github.com/Gemi-Team/video-to-skill
- https://github.com/iamcrisb/youtube-to-skill
- https://github.com/michalstrnadel/source-to-skill
- https://tube2skill.com/
- https://github.com/flisk-sh/skill-news
- https://github.com/TerenceBristol/claude-improve
- https://alirezarezvani.github.io/claude-skills/skills/engineering-team/self-improving-agent/
- https://www.warp.dev/blog/self-improvement-loop-for-skills
- https://joost.blog/self-updating-agent-skills/
- https://www.builder.io/blog/stop-installing-skills
- https://pinggy.io/blog/what_yc_is_funding_in_2026/
- https://www.extruct.ai/data-room/ycombinator-companies-s26/
- https://www.ycombinator.com/companies/industry/developer-tools
- https://arxiv.org/abs/2603.27277
- https://pantheon-org.github.io/agentic-context/analysis/deusdata-codebase-memory-mcp/

Research
- https://arxiv.org/abs/2602.12670
- https://arxiv.org/pdf/2602.20867
- https://arxiv.org/html/2611.33943v1
- https://arxiv.org/abs/2603.15401
- https://deeplearn.org/arxiv/857677/swe-skills-bench:-do-agent-skills-actually-help-in-real-world-software-engineering
- https://arxiv.org/html/2608.23067
- https://www.researchgate.net/publication/413592761_Signal_or_Noise_A_Benchmark_Study_of_Agent_Skills_in_Web_Development
- https://x.com/sermakarevich/status/2112198653469241856
- https://arxiv.org/abs/2608.10319
- https://codex.danielvaughan.com/2026/08/12/personalized-skills-coding-agents-generic-beats-personal-codex-cli-agents-md-skill-catalog-evidence/
- https://arxiv.org/html/2602.11988
- https://infoq.com/news/2026/03/agents-context-file-value-review/
- https://addyosmani.com/blog/audit-your-agent-files/
- https://www.thoughtworks.com/en-sg/radar/techniques/agent-instruction-bloat

Security
- https://arxiv.org/abs/2602.06547
- https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/
- https://arxiv.org/html/2605.28588
- https://labs.cloudsecurityalliance.org/research/briefing-csa-research-note-skill-md-agent-context-poisoning/
- https://techcrunch.com/2025/12/22/openai-says-ai-browsers-may-always-be-vulnerable-to-prompt-injection-attacks/
- https://venturebeat.com/security/openai-admits-that-prompt-injection-is-here-to-stay

Link ingestion / legal
- https://www.tomsguide.com/ai/google-gemini-will-now-watch-youtube-videos-for-you-heres-how-it-works
- https://community.openai.com/t/feature-request-allow-chatgpt-to-analyze-videos-from-urls-tiktok-youtube-etc/1082821
- https://creativeclaw.co/claude/watch-videos/
- https://raw.githubusercontent.com/bradautomates/claude-video/main/README.md
- https://mcpservers.org/servers/youtube-transcript-ai-mcp
- https://chromewebstore.google.com/detail/ahpgnigecmajdggfecogimmdlmlchgko
- https://discoveraiskills.com/skills/instagram-reels
- https://help.instagram.com/581066165581870
- https://help.instagram.com/740480200552298
- https://techcrunch.com/2024/01/24/court-rules-in-favor-of-a-web-scraper-bright-data-which-meta-had-used-and-then-sued
- https://www.mediapost.com/publications/article/392920/judge-sides-against-meta-in-battle-over-scraping-p.html
- https://conductatlas.com/platform/tiktok/tiktok-terms-of-service/prohibition-on-scraping-and-data-extraction/
- https://www.youtube.com/terms
- https://www.ce9.uscourts.gov/jury-instructions/civil/chapter-16/17-4-copyright-subject-matter-ideas-and-expression-17-u-s-c-102-b/
- https://www.govinfo.gov/content/pkg/USCODE-2024-title17/html/USCODE-2024-title17-chap1-sec102.htm

Memory / knowledge-graph layer
- https://www.ycombinator.com/companies/graphify-labs
- https://github.com/Graphify-Labs/graphify
- https://app.dealroom.co/companies/graphify_labs_yc_s26
- https://www.mindstudio.ai/blog/graphify-claude-code-knowledge-graph-large-codebase-70x
- https://dev.to/andrew-ooo/graphify-review-88k-star-yc-s26-code-knowledge-graph-5aip
- https://cognition.ai/blog/deepwiki-mcp-server
- https://www.cognition.ai/blog/new-self-serve-plans-for-devin
- https://andrew.ooo/answers/dosu-vs-deepwiki-private-codebase-coding-agents-2026/
- https://pypi.org/project/codeboarding/
- https://dev.to/brovatten/codeboarding-interactive-diagrams-of-code-2bbe
- https://www.augmentcode.com/changelog/context-engine-mcp-in-ga
- https://siliconangle.com/2026/02/06/augment-code-makes-semantic-coding-capability-available-ai-agent/
- https://sourcegraph.com/docs/pricing
- https://getunblocked.com/blog/sourcegraph-alternatives/
- https://sacra.com/research/greptile
- https://dev.to/jovan_chan_9500711396d4e6/greptile-review-2026-82-bug-catch-rate-the-1review-trap-and-who-should-pay-30month-4jao
- https://pantheon-org.github.io/agentic-context/analysis/oraios-serena/
- https://rywalker.com/research/claude-context
- https://dev.to/andrew-ooo/codebase-memory-mcp-review-99-fewer-tokens-for-ai-agents-4789
- https://code.claude.com/docs/en/memory
- https://zenn.dev/zenchaine/articles/claude-code-auto-memory-guide?locale=en
- https://learn.chatgpt.com/docs/customization/memories
- https://openai.com/index/chatgpt-memory-dreaming
- https://supermemory.ai/guides/cursor-long-term-memory/
- https://docs.devin.ai/desktop/cascade/memories
- https://techcrunch.com/2026/02/10/former-github-ceo-raises-record-60m-dev-tool-seed-round-at-300m-valuation/
- https://github.com/entireio/cli
- https://techcrunch.com/2025/10/28/mem0-raises-24m-from-yc-peak-xv-and-basis-set-to-build-the-memory-layer-for-ai-apps
- https://atlan.com/know/best-ai-agent-memory-frameworks-2026/
- https://github.com/lucasrosati/claude-code-memory-setup
- https://www.morphllm.com/obsidian-mcp-server
- https://arxiv.org/abs/2608.13568
- https://github.com/agentconnect-md/lsp-vs-grep-token-study
- https://arxiv.org/html/2611.13241
- https://arxiv.org/html/2610.30571
- https://arxiv.org/pdf/2611.09802
- https://arxiv.org/pdf/2605.14478
- https://www.axios.com/2026/03/31/anthropic-leaked-source-code-ai
- https://aviatrix.ai/threat-research-center/cursor-security-breach-malicious-claude-code-extension-2026/

Economics / market
- https://techcrunch.com/2026/03/10/ai-powered-apps-struggle-with-long-term-retention-new-report-shows
- https://www.revenuecat.com/blog/growth/ai-app-retention-study
- https://newsletter.pragmaticengineer.com/p/the-impact-of-ai-on-software-engineers-2026
- https://blog.jetbrains.com/research/2026/08/ai-coding-agent-adoption-2026/
- https://platform.claude.com/docs/en/about-claude/pricing
- https://www.economize.cloud/resources/open-ai/pricing/gpt-4o-mini-transcribe/
- https://artificialanalysis.ai/agents/coding-agents/claude-code
- https://dev.to/kunal_d6a8fea2309e1571ee7/ai-agent-cost-per-task-2026-token-budgets-break-even-math-1598
- https://hal.cs.princeton.edu/swebench
- https://getknack.ai/blog/claude-skills-marketplace
- https://skillhq.dev/
- https://www.agent37.com/blog/monetize-claude-code-skills
- https://tech.slashdot.org/story/24/10/11/1033247/openais-gpt-store-has-left-some-developers-in-the-lurch
- https://community.openai.com/t/is-revenue-sharing-dead-q1-2024-long-over-no-revenue-sharing-news/804196
- https://promptbase.com/blog/promptbase-select-creators
- https://bensbites.com/p/ads-in-your-chats
- https://www.tomsguide.com/ai/if-this-22-year-old-made-usd400-000-over-the-weekend-why-cant-i-inside-the-fake-ai-entrepreneur-boom
- https://dev.to/deepak_mishra_35863517037/5-dangerous-lies-behind-viral-ai-coding-demos-that-break-in-production-160m
