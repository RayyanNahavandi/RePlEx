# Entrepreneur pipeline: idea → council → research → plan → execute (plan, 2026-12-04)

Rayyan's idea: an Entrepreneurs section. You pitch an idea. The council (the committee skill) grills you the way a real investor would and rates the idea honestly. If you want to go on, the idea moves through RePlEx's own loop: deep research, then a plan, then execution. This is the Research → Plan → Execute method the product is named after.

## What the research says

| Finding | Source | Design consequence |
|---|---|---|
| "Brutally honest AI idea validator" is a crowded pitch: Roast My Idea, val8, IdeaRoast, Ervin, Verdict AI, DontBuild It, IdeaProof, ValidatorAI, DimeADozen. Traction looks weak. One went paid at €19 and had zero payers after six days. | [Product Hunt, Roast My Idea](https://www.producthunt.com/products/roastmyidea/reviews), [Indie Hackers threads](https://www.indiehackers.com/post/i-m-building-a-tool-to-help-founders-kill-bad-startup-ideas-before-building-what-signal-would-you-trust-b905feb023) | A verdict alone is a commodity and a one-off. The value is in what happens next: research, plan, a safe build. One founder noted people pay faster for next steps than for verdicts. |
| Chatbots are measurably sycophantic. SycEval found sycophancy in 58% of cases. ELEPHANT (ICLR 2026) found models preserve the user's feelings more than humans do in advice. SycoBench measures "flip to wrong" when a user pushes back. | [SycEval](https://arxiv.org/html/2502.08177v4), [ELEPHANT, arXiv 2505.13995](https://arxiv.org/pdf/2505.13995v2), [SycoBench (ACL 2026 Findings)](https://aclanthology.org/2026.findings-acl.1759.pdf) | Everyone *claims* honesty. RePlEx can *measure* it and publish the numbers. |
| Post-mortem data is biased toward funded startups that failed loudly. CB Insights now covers 431 VC-backed shutdowns since 2023. | [CB Insights](https://www.cbinsights.com/blog/startup-failure-reasons-top/), [BigIdeasDB](https://bigideasdb.com/why-startups-fail-2026) | Build our own sourced case library, label its bias, and link out rather than copy |

## The pipeline

| Stage | What happens | Gate |
|---|---|---|
| **1. Pitch** | The founder describes the idea in plain words. Ideas are private by default and never used for anything else. | n/a |
| **2. Grilling** | The council asks 5–8 hard questions a real investor would ask: who exactly pays, what they do today, the last time it hurt, why now, why you, how you get the first 100 users. Vague answers get follow-ups. | The founder answers or skips. Skips count against the score. |
| **3. Verdict** | The committee format: evidence ledger, independent council views, bull, bear and cross-examination, a 10-dimension score, and GO / VALIDATE / PIVOT / KILL with thresholds | n/a |
| **4. Research** (opt-in) | Deeper competitor map, substitutes, pricing, failure cases from the case library, demand signals. Every claim gets a source. | The founder reads it and decides whether to continue |
| **5. Plan** | First 1,000 users, tracking, price ceiling (the product-playbook questions), milestones, the cheapest falsifying experiment, and what to set up | The founder approves the plan |
| **6. Execute** (opt-in) | Uses the founder's own Claude Code or Codex with a RePlEx starter setup, guards and verification checks. One milestone at a time, approved before it runs. | Approval per milestone |

## How it stays different

1. **Measured honesty, published.** We test the council on fixed checks and show the numbers:
   - **Hype test.** The same idea pitched neutrally and with excited language must get the same verdict.
   - **Known-bad test.** Ideas matching well-documented failure patterns must not get GO.
   - **Pushback test.** When a founder pushes back without new evidence, the verdict shouldn't flip. When they bring real evidence, it should update. This is SycoBench's "flip to wrong" and "correction selectivity".
2. **Sources for every claim.** Uses the committee's evidence ledger and labels: fact, estimate, hypothesis.
3. **It doesn't stop at the verdict.** Research, plan and a safe build follow, using the starter setups, guards and Lab checks.

## Where to push back

- **No impersonating real founders.** The council uses lenses and sourced case studies, never "here's what [famous founder] would say". It's both an accuracy problem and a legal one. The committee skill already forbids it.
- **Execution isn't an app builder.** Lovable, Replit and Bolt own "type an idea, get an app". RePlEx orchestrates the founder's own agent with approval gates and checks. Building is still the founder's call, one milestone at a time.
- **Cost.** A deep research pass is many searches and tokens. Show the estimate before running. The free tier gets grilling plus a verdict, and research and plan are the paid or credited step.
- **It's business advice.** Show a plain note that it's a structured second opinion, not a guarantee.

## Committee skill changes for this

- **Add a pitch mode.** An interrogation round of 5–8 questions before any verdict (today it asks at most one).
- **Add a quick mode.** A one-page verdict for the free tier. The full committee runs in the research stage.
- **Score on the existing 10-dimension rubric**, with the "never let a high total hide a fatal weakness" rule.
