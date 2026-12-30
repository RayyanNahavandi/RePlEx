# Anthropic official skills: inventory (2026-12-03)

Source: [github.com/anthropics/skills](https://github.com/anthropics/skills) at commit 6e83444 (2026-12-01), read as untrusted content. Token counts are estimates (characters ÷ 4).

| Skill | Always loaded (description) | When triggered (SKILL.md body) | Files | Scripts | Scripts with network calls |
|---|---:|---:|---:|---:|---:|
| academy-guide | 248 | 1,653 | 2 | 0 | 0 |
| algorithmic-art | 81 | 4,832 | 4 | 1 | 0 |
| brand-guidelines | 59 | 478 | 2 | 0 | 0 |
| canvas-design | 72 | 2,891 | 83 | 0 | 0 |
| claude-api | 267 | 27,933 | 111 | 5 | 2 |
| discernment-nudge | 245 | 2,348 | 2 | 0 | 0 |
| doc-coauthoring | 107 | 3,835 | 1 | 0 | 0 |
| docx | 209 | 1,633 | 61 | 15 | 2 |
| frontend-design | 51 | 2,269 | 2 | 0 | 0 |
| internal-comms | 82 | 275 | 6 | 0 | 0 |
| mcp-builder | 69 | 2,684 | 11 | 2 | 0 |
| pdf | 109 | 1,878 | 12 | 8 | 0 |
| pptx | 185 | 6,839 | 58 | 17 | 2 |
| skill-creator | 79 | 8,156 | 18 | 10 | 0 |
| slack-gif-creator | 56 | 1,882 | 7 | 4 | 0 |
| theme-factory | 65 | 695 | 13 | 0 | 0 |
| web-artifacts-builder | 72 | 674 | 5 | 2 | 0 |
| webapp-testing | 51 | 893 | 6 | 4 | 1 |
| xlsx | 238 | 2,173 | 53 | 12 | 2 |
| **All 19 installed** | **~2,345 on every request** | | | | |

## Notes

- **Licence.** Each skill folder's `LICENSE.txt` is Apache 2.0 at this commit, except doc-coauthoring, which has no licence file. The README talks about the document skills (docx, pdf, pptx, xlsx) separately, so check them again before redistributing.
- **Spec.** `spec/` now just points to agentskills.io/specification, which the inspector should validate against.
- **skill-creator ships reusable tooling (Apache 2.0).**
  - `quick_validate.py` checks a skill's structure.
  - `run_eval.py` and `aggregate_benchmark.py` run evals and report variance.
  - `improve_description.py` tunes a skill's description so it triggers when it should and not otherwise.
  - These map directly onto the factory's Inspect, Test and Fit stations.
- **Biggest load-time costs:** claude-api (~28k tokens when triggered), skill-creator (~8k), pptx (~6.8k).
- **Network calls in scripts:** claude-api, docx, pptx, xlsx and webapp-testing. The security station should list the hosts they reach.
