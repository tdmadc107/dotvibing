# Project Instructions

> Entry point for AI coding sessions. Keep this file concise (< 150 lines) — put detailed specs in the linked files below.

## Essential Commands

```bash
# Install dependencies
# [Fill in: e.g., pnpm install]

# Run development server
# [Fill in: e.g., pnpm dev]

# Run tests
# [Fill in: e.g., pnpm test]

# Lint & typecheck
# [Fill in: e.g., pnpm lint && pnpm typecheck]

# Build for production
# [Fill in: e.g., pnpm build]
```

## Context Map (Read Before Acting)

Do not guess project conventions. Read the relevant file before making changes:

- **Product scope, domain & stack:** `.claude/CONTEXT.md`
- **System layout, data flow & boundaries:** `.claude/ARCHITECTURE.md`
- **UI/UX, API & database conventions:** `.claude/DESIGN.md`
- **External docs, setup runbook & indexes:** `.claude/DOCS.md`
- **Coding, testing & git rules:** `.claude/rules/`
- **Known pitfalls & past root causes:** `.claude/learnings/gotchas.md`
- **Active feature plans:** `.claude/plans/`

## Non-Negotiable Rules

1. Read `.claude/CONTEXT.md`, `.claude/ARCHITECTURE.md`, and `.claude/DESIGN.md` before designing or modifying non-trivial features.
2. Never commit secrets, `.env` files, `.claude/settings.local.json`, or `.claude/reviews/`.
3. Before marking any implementation task complete, run configured static checks (`lint`, `typecheck`) and the Targeted Behavioral Proof from the plan, or one you set for the task when there is no plan (avoid meaningless test/build theater).
4. When architecture, APIs, or gotchas change, update the corresponding `.claude/` file before finishing.
5. Prefer minimal, reversible changes over speculative refactors.
