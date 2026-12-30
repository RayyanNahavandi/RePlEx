# Contributing

Thanks for helping. A few rules keep the results trustworthy.

## Ground rules

- **Verdict rules are pre-registered.** The rules in [docs/SPEC.md](docs/SPEC.md) don't change after anyone has seen results. Propose a change for the next run, not the current one.
- **Never call a real model from tests.** Use the stub adapter or the fake `claude` binary in `test/`.
- **No runtime dependencies** unless it's agreed in an issue first. Node's standard library comes first.
- **Never commit secrets.** Keys live in `.env.local`, which is gitignored, and are read from `process.env`. Run `npm run setup` once so the pre-commit scan catches mistakes.

## Making a change

1. Open an issue first for anything bigger than a small fix.
2. Work on a branch and keep each PR to one change.
3. Run `npm test` and say in the PR which checks you ran.

## Code style

- TypeScript on Node 22 with built-in type stripping, tested with `node:test`.
- Imports use `.ts` extensions. No enums or parameter properties, since type stripping can't handle them.
- Keep the diff short. No speculative abstractions.

## Suggesting a tip

Open an issue with the tip's source, the claim it makes and its license. Tips need a license that allows copying, or have to be described in our own words.
