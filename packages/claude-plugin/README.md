# dotvibing (Claude Code Plugin)

Structured Vibe Coding plugin providing 6 standalone, context-efficient skills. Each one works on its own; none needs another to have run first:

- `/dotvibing:init` — Scan the codebase and populate the 5 core files in `.claude/`: Claude Code's project memory file, `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, and `DOCS.md`; also create missing rule files, plan template, and gotchas log
- `/dotvibing:plan` — Create a structured plan in `.claude/plans/` with a 5-Point Plan Quality Gate (read-only on source code)
- `/dotvibing:build` — Build any request directly, implement a plan, or fix findings from `.claude/reviews/latest.md` / PR-MR comments, always with Targeted Proof verification
- `/dotvibing:review` — Local diff & GitHub PR / GitLab MR audit across 7 dimensions in every round (project rules, Clean Code Ch. 17, security, and more), with a Coverage table and a 4-state Review Ledger
- `/dotvibing:sync` — Keep `ARCHITECTURE.md`, `DOCS.md`, and `learnings/gotchas.md` up to date
- `/dotvibing:fix` — Root-cause debugging with regression test and gotcha logging
