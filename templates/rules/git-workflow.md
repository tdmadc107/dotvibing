# Git Workflow Rules

- Use Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Keep commits atomic and scoped to a single logical change.
- Never force-push shared branches or commit `.env` / `.claude/settings.local.json`.
- Before opening a PR, run lint, typecheck, tests, and a self-review against `.claude/ARCHITECTURE.md` and `.claude/DESIGN.md`.
