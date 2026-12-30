# Research notes (raw, 2026-12-01)

## Competitors batch 1
- GitLab Duo Agent Platform GA Jan 15 2026 (Premium/Ultimate). Planner Agent, Security Analyst Agent, custom agents via AI Catalog. GitLab Credits usage pricing (Feb 2026). Free tier can buy credits (Mar 2026, 18.10). Code Review Flow flat 0.25 credits/review. Agentic false-positive detection GA. Src: about.gitlab.com/press/releases/2026-01-15..., about.gitlab.com/blog/gitlab-18-10..., infoq.com/news/2026/04/gitlab-flatrate-view-ai-access
- CodeRabbit: Series C $143M @ $1.5B Aug 12 2026 (Atomico, Smash). Launched "Agentic Change Management" = control layer governing software change. 17k+ customers, 2M+ reviews/wk. Sacra est $25M ARR end-2025 -> $50M Jul 2026. Src: siliconangle.com/2026/08/12/coderabbit-bags-143m..., techcrunch 2025/09/16 (Series B $60M @ $550M), sacra.com/c/coderabbit
- Cursor Bugbot: moved seat ($40/mo) -> usage billing May 2026, effort levels; forum complaints "+135% price hike", "drains budget". Src: cursor.com/blog/may-2026-bugbot-changes, forum.cursor.com/t/bugbot-price-hike-135/174859
- GitHub: Agentic autofix for CodeQL alerts GA Oct 15 2026 (GHAS/Code Security, GHEC). Copilot code review Sep 2026: self-resolves comments, shell tools to run builds/tests. CCR -> coding agent handoff (Oct 2025). Src: github.blog/changelog/2026-10-15-agentic-autofix..., github.blog/changelog/2026-09-11-auto-resolution...
- SonarQube: AI Code Assurance (quality gate for AI code) on Team (~$32-34/mo) + Enterprise; MCP server + CLI; AI CodeFix. Src: sonarsource.com/pricing
- Greptile: Series A $25M Benchmark Sep 2025 (~$180M val). $30/seat, 50 reviews, $1/extra (Mar 2026). Unverified Series B. Src: siliconangle.com/2025/09/23/greptile-bags-25m..., techcrunch 2025/07/18

## Batch 2
- !!! CodeRabbit Agentic Change Management (Aug 2026): "control layer for software change", human or agent authored. Triage + Review + Change Stack (explains large agent diffs) + Security (monitors shipped codebase). Claude Code plugin, Codex plugin (Codex triggers review, applies fixes), reads AGENTS.md. Src: coderabbit.ai/guides/what-is-agentic-change-management, infoworld.com/article/4208611, thenewstack.io/coderabbit-agentic-change-management-review/, coderabbit.ai/blog/why-agentic-change-management-starts-with-independent-ai-code-review, docs.coderabbit.ai/cli/codex-integration
  => This is nearly the exact RePlEx thesis ("independent" is in their own blog title). Big blow to differentiation.
- CodeBoarding: OSS (MIT) static analysis + LLM -> Mermaid diagrams, PR diagrams showing changed components, GH Action, ~1-2.5k stars. github.com/CodeBoarding/CodeBoarding
- DeepWiki (Cognition): free for public repos, wiki + diagrams + chat; MCP server mcp.deepwiki.com. Private = paid via Devin. OSS clones: deepwiki-open, OpenDeepWiki, CodeWiki (arxiv 2510.24428).
- Sourcegraph split from Amp (Dec 2025). Sourcegraph = code search/understanding, Enterprise from ~$16k/yr (3rd party). Amp free with BYO keys Sep 2026. sourcegraph.com/blog/why-sourcegraph-and-amp-are-becoming-independent-companies
- Vibe-coder security: crowded cheap tools: VibeScan, VibeSafe, NotElon $99/$299 audits, Lovable 2.0 built-in security scan. Stats (vendor-ish): Wiz May 2026 ~20% vibe apps serious vulns; Escape.tech 5,600 apps -> 2,000+ vulns, 400 secrets. Src: startuphub.ai/insights/ai-security-tools-vibe-coded-apps-2026, dev.to/solobillions/...

## Batch 3
- Entire (Thomas Dohmke, ex-GitHub CEO): $60M seed @ $300M Feb 10 2026. Checkpoints OSS CLI records agent session (prompts, files, tool calls, tokens) linked to commits, stored in git. Claude Code + Gemini CLI at launch. Later unveiled a Git forge with code review. Src: techcrunch.com/2026/02/10/former-github-ceo-raises-record-60m..., geekwire.com/2026/former-github-ceo-launches-rival-platform-built-for-ai-coding-agents/
  => agent observability / audit trail also funded heavily.
- Codex integration: `codex exec` non-interactive, `codex review`, TS SDK, openai/codex-action@v1. Docs pattern: Codex job read-only, emits patch artifact, separate job applies + opens PR. Src: developers.openai.com/codex/noninteractive, developers.openai.com/codex/github-action
- Cursor Cloud Agents API v1 public beta: POST api.cursor.com/v1/agents, user/service-account key. Src: cursor.com/docs/cloud-agent/api/overview
- Claude Code: headless `claude -p`, Agent SDK, hooks (PreToolUse/PostToolUse/Stop), GitHub Action anthropics/claude-code-action. (known; verify)
- Ponytail: github.com/DietrichGebert/ponytail. "lazy senior dev" prompt plugin for Claude Code (+others). Claims -54% code. JetBrains independent test (80 paired tasks): -15% code, -10.3% cost, -11% time; gains only where agent over-builds. Src: blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/
  => Useful as an input/skill to include, NOT a moat (free, prompt-level).
- Headroom: github.com/chopratejas/headroom, Apache-2.0, pypi headroom-ai. Proxy/library/MCP compressing tool outputs, logs, files. Claims 60-95% fewer tokens on JSON, 15-20% for coding agents (self-reported). Reversible (retrieval tool). => cost lever, NOT assurance. Risk: compressing evidence you need to verify.

## Batch 4 (tools + agent vendors' own security)
- Semgrep CE: engine LGPL-2.1, but Semgrep-maintained rules under Semgrep Rules License v1.0 = internal, non-competing, NON-SaaS only (Dec 2024). Opengrep fork (Aikido, Endor, Orca, etc.) LGPL-2.1, 1.0 in Mar 2025; Codacy switched to Opengrep Feb 2026. => A SaaS can't ship Semgrep's rules; use Opengrep + own/community rules. Src: semgrep.dev/blog/2024/important-updates-to-semgrep-oss, thenewstack.io/opengrep-launches..., docs.codacy.com/release-notes/cloud/cloud-2026-02-migrating-semgrep/
- CodeQL: terms bar use on private/closed code + automated CI unless customer has GHAS/Code Security license. => We CANNOT run CodeQL on customers' private repos as a SaaS. Can only trigger customer's own GHAS. Src: securitylab.github.com/tools/codeql/license, docs.github.com/en/billing/concepts/product-billing/github-advanced-security
- Trivy: Apache-2.0 but SUPPLY-CHAIN COMPROMISE Mar 19 2026 (TeamPCP): malicious v0.69.4, 76/77 trivy-action tags force-pushed to credential stealer; CVE-2026-33634. Lesson: pin by SHA/digest, isolate scanner runners from secrets. Src: aquasec.com/blog/trivy-supply-chain-attack/, github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23
- Anthropic: /security-review + GitHub Action (Aug 2025); "Claude Code Security" reported Feb 20 2026 (unconfirmed official page). Src: anthropic.com/news/automate-security-reviews-with-claude-code
- OpenAI: Aardvark -> Codex Security (Mar 6 2026), research preview, threat model, sandbox validation, patches. Src: openai.com/index/introducing-aardvark
  => The agent vendors themselves bundle security review. "Independent" is the only angle left vs them.

## Batch 5 (demand signal, Idea B, Idea C)
- Stack Overflow 2025 survey: trust in AI accuracy fell to 29% (from 40%), 46% distrust, favorability 60% (from 72%). Src: stackoverflow.blog/2025/12/29/developers-remain-willing-but-reluctant-to-use-ai... ; 2026 survey coverage: ~half trust AI output they can check easily; 78.7% say source attribution important (itbrief, unverified primary)
- Idea B: HPE Private Cloud AI incl air-gapped SKU; Dell AI Factory; Google air-gapped Gemini appliance (Cloud Next 2026, venturebeat); Go.AI $85M Series A Sep 2026 Go1 appliance (remio.ai); EdgeRunner AI $17.5M total defense air-gapped (May 2025, Madrona); Uptime Industries Lemony "AI in a box" (techcrunch 2025/06/11); Nuclearn (nuclear utilities appliance); Iterate.ai $6.4M.
  => Hyperscalers + OEMs + funded startups. Hardware = capital, inventory, support, long gov procurement (FedRAMP/IL5/CMMC). Poor founder fit.
- Idea C: A2A >150 orgs (LF Apr 2026), moving under Agentic AI Foundation (Aug 2026, axios); AGNTCY (Cisco->LF) directories/SLIM transport. Team agent memory startups: Mosaic (YC S26), JubarteAI (Cursor/CC/Codex/MCP), Augment Code Cosmos, Kawa Code, Tabnine; Entire Checkpoints. MCP Agent Mail (Jeffrey Emanuel, OSS) known.
  => protocol layer done; team-memory layer crowded + incumbents (Augment, GitHub, Cursor) will absorb.

## Batch 6
- Qodo: $70M Series B Mar 30 2026 (Qumra), total ~$120M, "trust layer"/code verification/governance; cross-repo review, mined rules, skill governance. Src: techcrunch.com/2026/03/30/qodo-bets-on-code-verification-as-ai-coding-scales-raises-70m/
- Agencies/rescue: many service firms sell "vibe code audits" (Redwerk, Instinctools, Brocoders Keep/Fix/Rebuild, Empat rescue). Signals services demand + manual. Src: redwerk.com/blog/vibe-code-audit/, instinctools.com/blog/vibe-coding-audit/, brocoders.com/blog/vibe-coded-prototype-passed-demo-now-what/
- Reward hacking: SpecBench (arXiv 2605.21384) all models saturate visible tests, gap to held-out; EvilGenie (arXiv 2511.21654) tested Codex/Claude Code/Gemini CLI; Cursor blog reward-hacking-coding-benchmarks (Jun 2026). Qodo recommends hidden acceptance tests outside agent workspace.
- Aikido: free 2 users; $350/$700/$1,050 mo (10 users). SAST, SCA, secrets, containers. Pentest from $4k.

## SYNTHESIS (my analysis)
- "Independent cross-agent assurance layer" is NOT a gap anymore: CodeRabbit ACM ($143M, "independent"), Qodo ($70M "trust layer"), Sonar AI Code Assurance, Entire ($60M audit trail), GitHub/GitLab/Cursor native, Anthropic/OpenAI native security agents.
- Independence only has value when buyer != builder. Dev teams buy CodeRabbit for themselves. Independence matters to: clients of agencies/freelancers, acquirers/investors (tech DD), insurers, non-tech founders who hired someone.
- Recommended wedge: small dev agencies + freelancers delivering AI-built apps to non-technical clients -> "independent acceptance report" per handover/milestone. Secondary: non-tech founders who received an app.
- Moat candidates: acceptance tests held outside agent reach + tamper detection + evidence-linked claims; stack-specific checks (Supabase RLS, Stripe webhook sig, Next.js route auth) for the vibe stack; shareable client-facing report as distribution.

## Batch 7 (pivot check, 2026-12-01)
- Buyer-side audits exist as a fragmented SERVICE market: many Fiverr/Upwork gigs ("audit your AI-built app", "72h senior audit"), agencies (Shakuro, Softkraft, MobiDev, a1qa, GetDevDone). No recognized standard for independent verification of AI code. Some auditors also fix = weak independence. Src: upwork.com/services/product/development-it-a-senior-code-audit-of-your-ai-built-app-full-report-in-72-hours-2073536141805562648, softkraft.co/ai-generated-project-audit/
- Tech DD for AI codebases: CodeDD from $250/audit; Plan A Technologies acquiring an AI assessment tool; Nagarro, Atomic Object services. Acquirers now ask what share is AI-generated and human-reviewed (saas.group). Early category.
- Runtime vibe-app scanning: Escape.tech (Shodan + dynamic testing of Lovable/Supabase apps), Vibe App Scanner (Supabase/Firebase checks). Lovable data: 10.3% apps critical RLS flaws (secondary). 77% of 62 Lovable apps use Supabase.
- PIVOT IDEA: be the inspection engine + standard. Sell first to the people selling audits (freelance auditors, agencies) = distribution, not competition. Independence by design (we never fix). Reproducible receipts tied to commit SHA.

## Batch 8 (super-harness idea, 2026-12-01)
- Matt Pocock skills: github.com/mattpocock/skills, in Claude Code official marketplace, ~21-36 skills (grill, PRD, issues, TDD, triage, diagnose). Very popular (160k stars per secondary source, unverified). Free.
- Superpowers (obra / Jesse Vincent): workflow skills (brainstorm, plan, TDD, debug, subagent dev, review), in Anthropic official marketplace since Jan 2026. Free.
- Proof: "AI PDLC harness for solo devs" Claude plugin (LinkedIn). Same harness concept.
- OpenSEO: github.com/every-app/open-seo, MIT, MCP server + agent skills, uses DataForSEO API (paid key). Hosted openseo.so.
- Codebase graph MCPs: Codebase-Memory (arXiv 2603.27277; ~412k vs ~3.4k tokens on structural questions, via review), CodeGraph (-59% tokens self-reported), LeanKG, tokensave. Plus DeepWiki MCP, Serena (known), Augment Context Engine (known).
- Claude Marketplace (Sep 2026): 222 plugin entries Jun 2026; no paid listings / revenue share found. Anyone can host a marketplace (git repo + manifest).
- Escape.tech blog: "harness engineering" = instructions, context, tools, runtime, permissions, review loops, verification. OpenAI released plugin running Codex inside Claude Code.
=> Every individual harness piece is free/OSS. Novel bit = one verified project map read by BOTH founder (diagrams) and agent (tokens) + checks the agent can't edit.

## Batch 9 (best-practice lab idea, 2026-12-01)
- SkillsBench (arXiv 2602.12670, NeurIPS 2026 poster): curated skills +16.2pp avg; self-generated skills -1.3pp; focused skills (2-3 modules) beat comprehensive docs; small model + skills can match bigger model. Not yet replicated.
- SWE-Skills-Bench (arXiv 2603.15401): skills change reasoning without reliably improving outcomes; depends on domain fit.
- Tessl registry: review evals for 2k+ (Jan) -> ~5k skills pass checks (Apr 2026); unified quality + impact score. Overlaps "test skills" part.
- LangChain Better-Harness (Apr 2026): hill-climb harness with evals, holdout sets. Google dev blog: behavioral evals on tool calls/file edits. Thoughtworks Radar Nov 2026: "harness quality evaluation". Martin Fowler: harness engineering = guides + sensors.
=> Nobody found publishing independent, repeated tests of viral workflows on realistic founder apps. Lab = moat candidate (proprietary eval data) + content marketing engine.

## Batch 10 (skill creator, news+implement, link/Reel ingest, 2026-12-01)
- Skill supply-chain risk: arXiv 2602.06547 (98,380 skills, 157 confirmed malicious, 1 actor = 54%); Snyk ToxicSkills (3,984 skills, 13.4% critical issues; Feb 2026 campaign 30+ malicious skills vs Claude Code/OpenClaw via ClawHub); arXiv 2604.02837 (26.1% of 42,447 skills vulnerable); SKILL-INJECT benchmark arXiv 2602.20156.
- AI newsletters saturated (TLDR AI, Rundown, Ben's Bites etc.) incl Claude-specific: The Daily Claude (buttondown), Claude Code Briefing podcast, AI Dev Stack (ghost), aiwithremy. None found with an "implement" step.
- Save/summarize short video apps crowded: ChillScript ($12.99/mo pro), RecapIt, StashR, Save AI, ReSerch (on-device), Trott, AI TLDRR. None found that implement into an agent setup.
- Anthropic skill-creator already interviews, writes skills, runs evals. Claude Code /hooks exists. SkillsBench: self-generated skills ~ -1.3pp.
=> Unifying loop: Discover -> Test (Lab) -> Personalize -> Install safely (diff/approve/undo) -> Verify. Positioning: "the safe way to keep your AI setup up to date". Cheapest v0 = newsletter with tested verdict + copy-paste install prompt.

## Direction (Rayyan, 2026-12-01)
- RePlEx = "keep your AI up to date". Like Dependabot for your AI setup. Sources: news scrape + user-pasted links/Reels. Pipeline: Found -> Understood -> Safety check -> Built (skill/hook) -> Tested (vs current setup + placebo) -> Ready -> Installed (undo). Visual pipeline shown to user. Personalized by project type (website, game, ...).
- My adds: updates must also retire/replace skills (cap active skills, SkillsBench says focused > comprehensive); test centrally per project type, quick smoke test on user's repo; never promise "safe", show what was checked.
- Pending: Rayyan OK on scope (spec + clickable prototype); PassPlus repo access for proof-of-concept.

## Bear agent spot-check (2026-12-01), I verified independently
- Graphify Labs YC S26: confirmed, 100k+ stars in 117 days (company blog), 116K+ stars/6.5M PyPI (YC page), enterprise air-gapped. github.com/Graphify-Labs/graphify. => memory/graph layer basically taken in OSS.
- Claude Code plugin-relevance docs: confirmed (marketplace relevance signals -> install suggestion, never auto-install). Official "Claude Code Setup" plugin + claude-automation-recommender analyse codebase and recommend hooks/skills/MCP/subagents. => "recommend setup by project type" is native.
- WebDev-Skills-Bench (arXiv 2608.23067, Aug 2026): 31 public web skills, 50 projects, 1,000 tasks; injecting skill LOWERED Pass@2 1.3-4.2%, tokens +72-394%; gains only 17-36% of pairs; rankings transfer weakly across models; ANTI-PATTERN rules beat example-heavy content. => direct evidence skills often hurt; interesting: "don'ts" > examples.
- skills.sh: 1M skills, ~280M installs in 7 months (Vercel report, Sep 2026).

## Bull agent spot-check + SYNTHESIS (2026-12-01)
Verified: Dependabot supports APM skill manifests (GitHub changelog 2026-11-03, version updates only). AIR $50M seed Sep 2026 (Sequoia, Greenoaks): vets agent skills/add-ons, filters ~27%, vetted marketplace. Tessl task evals (Feb 2026) baseline vs with-skill; repo evals in beta (closest threat to "tested on your repo").
Gap both agents agree on: independent public verdicts on viral AI tips + tested on YOUR repo + subtraction (retire what hurts). Evidence for subtraction: 202-skill library -21%; selection accuracy >90% @20 -> ~20% @200; WebDev bench skills -1.3..-4.2% Pass@2, +72-394% tokens; anti-pattern rules > examples.
Recommended positioning: "independent tester for AI setups" / Wirecutter for AI tips. Pillars: (1) free public verdicts (brand + content flywheel), (2) paid setup audit/diet on your repo with measured token savings, (3) safe install/undo for winners. Map built on open-source graph (Graphify) with free plain-English view. Defer: news-scrape-everything, taste-interview creator, bug/dup checks, Obsidian view, multi-tool.
First customer: heavy Claude Code solo builders. Instagram non-tech = free content audience.
Validation (2 wks): 5 public tested verdicts on viral tips; concierge setup audit for 10 heavy users, charge $29-49 for last 5. Pass: >=6/10 measurable savings, >=3 pay.
