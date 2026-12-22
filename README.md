# dotvibing

**Structured Vibe Coding** — an npm CLI and Claude Code plugin for scaffolding a clean `.claude/` workspace, 5 core context files, and 6 standalone 1-layer AI workflow skills.

## Quick Start

### Option A: npm CLI (works in any repo, zero runtime dependencies)

```bash
npx dotvibing init
```

Available presets and flags:

```bash
npx dotvibing init --preset minimal      # 5 core docs + settings.json
npx dotvibing init --preset standard     # + rules/, plans/, adr/, learnings/
npx dotvibing init --preset full         # + .claude/skills/dot* (all 6 local skills)
npx dotvibing init --with-skills         # Add local skills to any preset
npx dotvibing init --force               # Overwrite existing files
npx dotvibing doctor                     # Validate .claude/ structure & config
```

### Option B: Claude Code Plugin (Marketplace)

Inside Claude Code:

```text
/plugin marketplace add tdmadc107/dotvibing
/plugin install dotvibing@dotvibing-marketplace
```

> Tip: If you install the Claude Plugin, run `npx dotvibing init --preset standard` in your project so you get the `.claude/` docs without duplicating skills locally.

## Generated `.claude/` Structure

- **5 Core Files:** `CLAUDE.md`, `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DOCS.md`
- **Config & Local Ephemeral Files:** `settings.json`, plus `settings.local.json` and `.claude/reviews/` (auto-added to `.gitignore`)
- **Rules & Workspace:** `rules/`, `plans/`, `adr/`, `learnings/gotchas.md`
- **Local Skills (`full` / `--with-skills`):** `.claude/skills/dot{init,plan,build,review,sync,fix}/SKILL.md`

## 6 Standalone Skills (Single-Layer, Token-Efficient)

| Purpose | Claude Plugin Command | Local npm CLI Command | Key Design & Guardrails |
| :--- | :--- | :--- | :--- |
| Scan repo & fill core docs | `/dotvibing:init` | `/dotinit` | Single-layer repo scan |
| Write structured plan | `/dotvibing:plan` | `/dotplan` | Locks source edits + 5-Point Plan Quality Gate (Behavior-Scoped Verifiability Gate) |
| Implement plan or fix review | `/dotvibing:build` | `/dotbuild` | Mode A: `dotbuild review` / PR-MR comments; Mode B: plan + cleanup + Targeted Proof |
| Audit local diff or PR/MR | `/dotvibing:review` | `/dotreview` | `context: fork`, Clean Code (Ch. 17) heuristics, multi-round Review Ledger (`.claude/reviews/latest.md`) |
| Sync docs & gotchas | `/dotvibing:sync` | `/dotsync` | Minimal targeted updates |
| Diagnose & fix bug | `/dotvibing:fix` | `/dotfix` | Checks `gotchas.md` first + regression test |

### Multi-Round Review & Fix Loop

1. Run `/dotreview` (or `/dotreview #123` / `/dotreview !123`) — writes findings with IDs (`[R1-01]`) and status `[OPEN]` to `.claude/reviews/latest.md`.
2. Run `/dotbuild review` — fixes `[OPEN]` Critical/Major items and marks them `[FIXED_BY_BUILD]`.
3. Run `/dotreview` again (Round 2+) — re-verifies `[FIXED_BY_BUILD]` items to `[VERIFIED]`, checks regressions, and never re-opens `[VERIFIED]` or `[WONTFIX]` items.

## Development & Publishing

```bash
npm run sync            # Sync templates/ & skills/ into packages/cli/assets/
npm test                # Verify sync, CLI presets, doctor, and plugin manifests
npm run validate:plugin # Run Claude Code's strict plugin validator
```

To publish the npm package:

```bash
npm view dotvibing      # Confirm package name availability first
cd packages/cli && npm publish
```

## License

MIT
