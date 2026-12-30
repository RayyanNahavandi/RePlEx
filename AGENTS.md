# RePlEx

An independent tester for AI coding setups. The Lab runs a real coding agent on real tasks with and without a tip, and measures whether the tip helps.

This file is shared by every coding agent (Codex reads it directly, Claude Code imports it from CLAUDE.md).

## Where things are
- Spec: `docs/SPEC.md`. Architecture: `docs/ARCHITECTURE.md`. Tickets: `docs/TICKETS.md`.
- Research: `docs/research/`. Decisions: `docs/decisions/`. Framework: `docs/eaaa/FRAMEWORK.md`.
- Skills: `.claude/skills/` and `.agents/skills/` (eaaa-workflow, competitor-sweep).

## Stack and tests
- TypeScript on Node 22 with built-in type stripping, `node:test`. No runtime dependencies unless agreed.
- Imports use `.ts` extensions. No enums or parameter properties (type stripping can't handle them).
- Hooks are plain `.mjs` so they run on any Node 22.
- Run tests with `npm test`. Never call a real LLM from tests. Use the stub adapter or the fake `claude` binary.
- Run `npm run setup` once per clone to turn on the pre-commit secret scan.

## Rules
- Workflow is EAAA: grill, spec, tickets, test-first build, dual-desk review, retro (see the eaaa-workflow skill).
- Verdict rules in the spec are pre-registered. Don't change them after seeing results.
- Never run destructive commands, force push, or read `.env` files without the user's OK. Secrets live in `.env.local` and are read from `process.env`.
- Shortest working diff. Standard library and native features first. No speculative abstractions, filler comments or banners.
- Don't claim something works unless it was tested. Say which checks ran.
- Code and prototype changes go on a branch with a small PR, one change per PR, so each is easy to review and roll back. Split big changes into several PRs. Docs-only changes can go straight to main.
