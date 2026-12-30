---
name: eaaa-workflow
description: Rayyan's EAAA workflow (grill, spec, tickets, test-first build, dual-desk review, retro) plus its guardrails. Use for substantial coding, robotics or UI work in this repo, such as a new feature, a multi-file change, a design or architecture question, or a bug with no obvious cause. Skip it for small edits and quick questions.
---

# EAAA workflow

Facts are the agent's job. Decisions are the user's. Scale each stage to the size of the task, and skip stages that would only add ceremony. Full framework: `docs/eaaa/FRAMEWORK.md`.

## 1. Grill (think three steps ahead, then ask)
Research first: read the code, docs, decisions and research notes so you only ask what you can't find out. Then ask a few sharp questions at once about anything that would change the design: scope, edge cases, error handling, what "done" means. Don't re-ask anything already confirmed. For big multi-step work, show the scope you'll follow and wait for an OK.

## 2. Destination spec and seams
Say what the finished thing does, which interfaces and types change, the constraints, and the checks that prove it works. Reason through architecture fully, with tradeoffs. Minimalism does not apply here.

## 3. Tickets
Split the work into small steps, each with its own acceptance check. Each ticket should fit in a clean context (aim for under about 15k tokens of reading). Record them in `docs/TICKETS.md`.

## 4. Build test-first
Write a failing test for the behavior, then the smallest code that passes, one ticket at a time. Reuse what exists, then the standard library, then native platform features, and only then new code or dependencies. Name what you skipped. For independent tickets, a clean-context subagent per ticket is an option when the user wants parallel work.

## 5. Dual-desk review
Review twice and report the two separately.
- **Standards desk:** correctness, types, security, performance, conventions, no slop.
- **Spec desk:** does it do what stages 1 and 2 asked, and only that?
List checks that passed, failed, or weren't run. A passing test isn't proof it works in production.

## 6. Retro
Note decisions, agreed interfaces, recurring friction and what's left. Turn any repeated mistake into a proposed deterministic check (a hook, test or lint rule). Don't change the user's setup without asking.

## Guardrails
- Hooks in `.claude/hooks/` block destructive commands, secrets and `.env` reads. If one blocks you, explain why and ask. Never work around it.
- Read large files by range after a search, not whole.
- Anti-slop: shortest working diff, no speculative abstractions, no filler comments or banners, tables in Markdown rather than raw JSON.
- Token-saving tools (RTK, ast-outline, Headroom) are unverified claims until the RePlEx Lab measures them.

## Domain notes
- **Robotics:** inspect the real hardware, pins and firmware before suggesting wiring or code. One small step at a time, explain every wire first, never assume a part is owned or verified.
- **UI:** start from a design system (style, palette, type), then polish spacing, motion, states and accessibility.
- **Trading bot:** code enforces every risk limit, and model output never sets size or stops. Never suggest loosening pre-registered go-live criteria.
