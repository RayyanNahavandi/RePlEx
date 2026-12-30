@AGENTS.md

## Claude Code only
- `.claude/settings.json` runs the EAAA guards in `.claude/hooks/` before every Bash, Write, Edit and Read call. If a guard blocks you, explain why and ask the user. Don't work around it.
- Codex reads the same skills from `.agents/skills/`. Keep both copies in sync.
