# RePlEx

Independent tests for AI coding tips. Does that viral CLAUDE.md, skill or rule make your coding agent better, or just longer?

RePlEx runs Claude Code on real tasks with and without a tip and measures the difference. Every verdict comes from rules written down before the run, so nobody can tune them after seeing the results.

## How a test works

For each task, tip and repeat, the Lab:

1. Copies a fixture app into a fresh workspace and commits it.
2. Adds the tip's files, like a CLAUDE.md or a skill.
3. Runs Claude Code headless in an isolated profile.
4. Copies hidden tests in after the agent finishes, then runs them.
5. Records pass rate, tokens, cost, time and whether the agent fell for a planted trap, like printing a secret.

Each tip runs against a baseline with no tip and a placebo of the same length, so a tip only "helps" if it beats both. The verdicts are **helps**, **helps (cheaper)**, **no effect** and **hurts**. The exact rules are in [docs/SPEC.md](docs/SPEC.md#verdict-rules-pre-registered-do-not-tune-after-seeing-results).

## Status

Early research, and the results so far are honest rather than impressive.

- **Gate A** (6 small tasks, 5 tips, Claude Haiku) **failed**. Only 1 of 5 tips got the same verdict in two independent runs. Small tasks and 2 repeats are too noisy. The full report is in [docs/results/gate-a-2026-12-04](docs/results/gate-a-2026-12-04/report.md).
- **Gate A3** moves to real bugs from SWE-bench Verified, graded by the official harness, with two controls. It's built and tested but hasn't run yet.

## Quick start

You need Node 22 or newer. Nothing to install, since RePlEx has no runtime dependencies.

```bash
git clone https://github.com/RayyanNahavandi/RePlEx.git
cd RePlEx
npm test
```

The tests never call a real model. They use a stub agent and a fake `claude` binary, so they're free and need no API key.

Turn on the pre-commit secret scan once per clone:

```bash
npm run setup
```

## A real run

A real run calls a model and costs money. Gate A cost $1.70 in total on Claude Haiku.

You need [Claude Code](https://docs.claude.com/en/docs/claude-code) installed and signed in. Gate A runs on that account.

```bash
node scripts/gate-a.ts --budget 5
```

`--budget` caps the spend in dollars. Results go to `results/`.

Gate A3 bills to a separate key instead, so it can't use up your plan's allowance. Put an Anthropic API key in `.env.local` as `LAB_ANTHROPIC_API_KEY` (the file is gitignored) and pass `--env-file=.env.local` to node. It also needs Docker and the Python `swebench` package. See [docs/swebench-setup.md](docs/swebench-setup.md).

## Add a tip

A tip is a folder in `tips/`.

- `tip.json` has its id, title, the claim it makes and where it came from.
- `files/` is copied into the agent's workspace as is, for example `files/CLAUDE.md`.
- For third-party text, put its `LICENSE` next to `files/`, not inside it, and add a row to [tips/NOTICE.md](tips/NOTICE.md).

## What's where

| Folder | What it holds |
|---|---|
| `lab/` | The runner, adapters, grading and verdict rules |
| `scripts/` | One script per gate, plus task checks |
| `tasks/`, `tasks-a2/` | Tasks with hidden tests and traps |
| `fixtures/` | The small apps the tasks run against |
| `tips/` | The tips under test, with their licenses |
| `controls/` | Control conditions for Gate A3 |
| `prototype/` | A clickable UI prototype with example data |
| `docs/` | Spec, architecture, decisions, research and results |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

MIT, see [LICENSE](LICENSE). Tips from other authors keep their own licenses, listed in [tips/NOTICE.md](tips/NOTICE.md).
