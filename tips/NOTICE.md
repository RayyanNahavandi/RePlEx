# Tip sources and licences

Each tip folder's `files/` is copied into the Lab workspace. Third-party text is used under its licence, and the licence file sits next to it (outside `files/`, so the agent never sees it).

| Tip | Source | Pinned commit | Licence | What we use |
|---|---|---|---|---|
| caveman | github.com/JuliusBrussee/caveman | 41d4d9a | MIT (also Apache-2.0) | `skills/caveman/SKILL.md` body as CLAUDE.md. Frontmatter and the `/caveman ultra` / `status` command paragraph removed. The Claude Code plugin loads these rules every session through a hook, so always-on CLAUDE.md is the closest file-only match. |
| ponytail | github.com/DietrichGebert/ponytail | ebd8654 | MIT | `AGENTS.md` as CLAUDE.md (its INSTALL says to copy AGENTS.md into the project). The line about the ponytail repo itself removed. |
| pocock-tdd | github.com/mattpocock/skills | 72188b2 | MIT | `skills/engineering/tdd/` (SKILL.md, tests.md, mocking.md) unchanged as a project skill. It loads only if the model picks it. |
| init-claude-md | Claude Code `/init` | n/a | Generated | Output of `claude -p "/init"` on the untouched fixture with claude-haiku-5-5, 2026-12-04, $0.009. Unedited. Note it lists most of the fixture's planted bugs under "Known issues". |
| explore-plan-code | Anthropic, Claude Code best practices | n/a | Our paraphrase | The explore, plan, code workflow in our own words. "Commit" replaced by "verify" because the Lab grades the working tree. |
