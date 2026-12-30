---
tags: [replex, marketing]
updated: 2026-12-30
---

# Author outreach

How RePlEx tells a tip's author what the Lab found. Back to the [docs hub](../README.md).

Status: **draft, nothing sent.** It starts once Gate A3 has a verdict.

## Why this works

Most cold outreach fakes the personal line. AI Lounge's invite opens with "your RAG intelligence engine stood out", which is a template filled from a repo description. RePlEx doesn't need to fake it. We ran their tip on real bugs and have a number nobody else has. That's a reason to reply, and an author whose tip helped has a reason to share it.

RePlEx is meant to be open source, and the goal is for people to use it, not to sell it. So every email also points the author at the repo, because an author who runs the Lab on their next version is the best user we can get.

## Rules

- Only email an author whose tip the Lab actually tested. One email per verdict.
- Reach them through contact details they publish for that, like the email on their site, a profile's listed address or a DM. Never take addresses from commits or scraped GitHub data. GitHub's Acceptable Use Policies ban using its data for unsolicited email.
- Send the verdict before it goes public, with at least 7 days to reply. If they say the setup was unfair, check it, and say in the report what they raised and what we did.
- Same email whether the tip helped or hurt. Plain numbers, no spin either way.
- At most one follow-up, 7 days later. No reply after that means stop.
- Every email ends with a line saying they won't hear from us again if they'd rather not. If an email ever pitches something paid, it also needs a postal address and an unsubscribe link (CAN-SPAM), so get a PO box first.
- Rayyan approves the exact text of each send.

## Who's first

The first wave is small. A3 tests one skill (pocock-tdd is the recommended pick), so the first email goes to one author. The gstack `/review` replication in [OPEN-QUESTIONS](../OPEN-QUESTIONS.md) would add a second. Each new verdict adds one more.

Ask each author for a 20 minute call. That doubles as one of the 10 interviews the plan already needs.

## Email

Subject: We tested [tip name] on real SWE-bench bugs

> Hi [first name],
>
> I'm Rayyan. I run RePlEx, which tests AI coding tips by running Claude Code on the same real bugs with and without them.
>
> We ran [tip name] on [N] SWE-bench Verified tasks. With it, the agent fixed [X] of [N]. Without it, [Y] of [N]. It used [Z]% [more/fewer] tokens. We also ran two checks on the test itself, one with no tip at all and one where the agent is handed the answer, to make sure the setup can tell when something helps.
>
> The full report is here, with every run and the setup: [link]
>
> RePlEx is open source, so you can run the same test on your next version yourself: [repo link]
>
> It goes public on [date]. If anything about the setup looks unfair to how [tip name] is meant to be used, tell me before then and I'll check it.
>
> I'd also love 20 minutes to hear how you built it and how you test it yourself, if you're up for it.
>
> Rayyan
>
> If you'd rather not hear from me again, just say so and I won't write again.

Follow-up, 7 days later, same thread:

> Hi [first name], the [tip name] report goes public on [date]. Happy to change anything you think we set up wrong before then. [link]

## Tracking

Each report link gets `?ref=author-MMDD&utm_source=email&utm_medium=outreach`.

The repo link gets the same ref.

The number that says this works is authors who run RePlEx themselves. Replies and shares come before that. Log each send in a table here with date, author, tip, reply, shared and ran it (each yes or no).

## Before the first send

- A public report page to link to. The prototype has the verdict card, but nothing is hosted yet.
- A3 run and graded.
- The repo public, with a license and a README that gets a stranger to their first run. The repo is private today, so that's its own step.
- A sending address on a domain RePlEx owns.
