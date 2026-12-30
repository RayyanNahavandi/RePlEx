---
name: competitor-sweep
description: Sweep and audit a product's competitors, then rank what to implement. Use when asked who the competitors are, what they do better, how we compare on price or features, or why AI answers and search recommend them instead of us.
---

# Competitor sweep

A sweep finds the competitors buyers actually meet, reads each one's own public pages, and ends in a ranked list of things worth building. It's built from the PassPlus sweep of 2026-12-10, which turned into seven shipped PRs.

Facts are the sweep's job. What gets built is Rayyan's call, so the sweep recommends and stops.

## Steps

### 1. Find who buyers meet

Competitors are whoever answers the buyer's question, not whoever we think of.

- Write 3 to 5 buyer questions in the buyer's words, such as "best free X", "cheap X with Y", and "what is <our brand>?". Reuse last sweep's questions when there was one, so results compare month to month.
- Ask them logged out, in a clean browser (the built-in browser pane works), in ChatGPT with search on and in Google (note the AI Overview and the top results). Engines that need a sign-in get "not tested" and the date.
- Record what each engine named for each question, not only whether we appeared.

Done when every question has a row per engine, and the union of named sites is the competitor list.

### 2. Read each competitor's own pages

For every site on the list, collect these from the site itself:

| Field | Where it comes from |
|---|---|
| Price and plans | The seller's pricing or checkout page |
| Free without signup | Use the site logged out |
| Content volume | Count of URLs in `/sitemap.xml` (follow sitemap indexes) |
| Domain age | RDAP or WHOIS creation date |
| The product's core numbers | The site's own claims (question counts, features), with a caveat if they can't be checked |
| Trust page | Its About page: named people, methodology, sources |
| AI and search setup | `robots.txt` (which bots it blocks), `/llms.txt`, structured data types |
| Comparison pages | Sitemap URLs with "best", "vs", "alternatives" or "compare" |

Every number gets a source URL and the date read. A number seen only in an AI answer or another site's roundup is labeled "per <source>" until confirmed on the seller's page. AI answers repeat wrong prices: in the PassPlus sweep ChatGPT recommended a $14.99 pack that was really a waitlist.

Done when every competitor row has every field filled with a value, "not stated", or "not public", each with its source.

### 3. Compare honestly

Put our product in the same table with the same fields. Then write two short lists:

- **Where we win**, with the number that shows it.
- **Where we lose**, with the number that shows it.

Then explain what the AI answers and search results reward, judged by what the named sites have in common. Evidence beats intuition here. The PassPlus sweep found that robots.txt and llms.txt decided nothing (three cited sites block AI crawlers), while indexable page count and honest comparison pages decided a lot, and polish mattered little (a site with a template About page was Google's first pick).

### 4. Rank what to implement

List the changes worth making, ranked by likely effect on the product's one number (the single metric that says the product is working). For each item give:

- what to build, in one line
- the evidence from steps 2 and 3 that it matters
- rough size (one PR, several, or ongoing)
- whether it needs Rayyan's decision first: pricing, the free tier, new content during maintenance mode, or anything that reaches users

Prefer moves that reuse what the product already has. Only copy what the competitor proves works. Ideas get adapted into our own work, never their content.

### 5. Write it down and stop

Save the report in the product repo as `docs/marketing/competitor-audit-<YYYY-MM-DD>.md`, with the AI citation rows added to `docs/marketing/ai-citations.md` (create both if missing). Sections, in order: who buyers meet (step 1), the sites at a glance (step 2 table), where we stand (step 3), what to implement (step 4).

Then give Rayyan the top three items and ask which to start. Building starts only on his yes, one PR per item.

## Ground rules

- Public pages only, read logged out. Create no accounts, start no trials and buy nothing on a competitor's site.
- Read their content to learn the pattern, then write our own. Their questions, copy and images stay theirs.
- Comparison pages we publish name every product fairly, use prices checked on the seller's own page with the date, and disclose that we wrote them.
- Keep the sweep about improving our product. Anything posted about a competitor goes to Rayyan first.
- Rerun monthly, or before a launch or price change, with the same buyer questions.
