# dotvibing

**Structured Vibe Coding** — an npm CLI (zero dependencies, Node >=18) and Claude Code plugin that scaffolds a clean `.claude/` workspace, 5 core context files, and 6 standalone 1-layer AI workflow skills.

## Prerequisites

- **Node.js >= 18.0.0** (for the npm CLI)
- **Git** (for diff, branch, and workflow commands)
- **Claude Code** (for running `/dotvibing:*` or `/dot*` skills)
- *(Optional)* **GitHub CLI (`gh`)** or **GitLab CLI (`glab`)** for PR/MR reviews

## Installation

Choose **Option A** (npm CLI only), **Option B** (Claude Code Plugin), or the **Recommended Combo** (Plugin + `standard` scaffold so skills stay auto-updated without duplicating local skill files).

### Option A: Install via npm CLI (Fastest, Works in Any Repo)

Run directly with `npx` (no global install needed):

```bash
# Interactive preset picker
npx dotvibing init

# Or pick a preset directly:
npx dotvibing init --preset minimal      # 5 core docs + settings.json
npx dotvibing init --preset standard     # + rules/, plans/, adr/, learnings/
npx dotvibing init --preset full         # + 6 local skills (/dotinit, /dotplan, /dotbuild, /dotreview, /dotsync, /dotfix)
```

Or install globally:

```bash
npm install -g dotvibing
dotvibing init --preset full
dotvibing doctor
```

Useful CLI flags:

| Flag / Command | Behavior |
| :--- | :--- |
| `dotvibing init --preset minimal\|standard\|full` | Scaffold `.claude/` using the chosen preset |
| `dotvibing init --with-skills` | Include the 6 local `dot*` skills with any preset |
| `dotvibing init --force` | Overwrite existing files in `.claude/` (safe skip by default) |
| `dotvibing init -y` | Non-interactive mode (defaults to `standard`) |
| `dotvibing init --cwd <path>` | Run against a specific target directory |
| `dotvibing doctor` | Validate `.claude/` files, JSON settings, `.gitignore`, and skill frontmatter |

### Option B: Install as a Claude Code Plugin (GitHub Marketplace)

Inside a Claude Code session:

```text
/plugin marketplace add tdmadc107/dotvibing
/plugin install dotvibing@dotvibing-marketplace
```

Or in one command from your terminal (Claude Code v2.1.292+):

```bash
claude plugin install dotvibing --marketplace tdmadc107/dotvibing
```

To keep the plugin updated automatically, open `/plugin` → **Marketplaces** → select `dotvibing-marketplace` → enable **Auto-update** (or run `claude plugin update` manually).

### Recommended Combo Setup

1. Install the Claude Code Plugin (Option B) once globally for auto-updating `/dotvibing:*` skills.
2. In each new project, run `npx dotvibing init --preset standard` to generate the `.claude/` docs and workspace folders without duplicating skills locally.
3. Run `/dotvibing:init` (or `/dotinit` if using `--preset full`) to auto-populate the 5 core context files from your codebase. It also creates any missing rule files, plan template, and gotchas log, so the plugin works without step 2.

If your project already has a `CLAUDE.md` at its root, both the CLI and the skill keep using that file instead of adding a second one in `.claude/`.

## Generated `.claude/` Structure

- **5 Core Files:** `CLAUDE.md`, `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DOCS.md`
- **Config & Local Ephemeral Files:** `settings.json`, plus `settings.local.json` and `.claude/reviews/` (auto-added to `.gitignore`)
- **Rules & Workspace:** `rules/`, `plans/_template.md`, `adr/000-template.md`, `learnings/gotchas.md`
- **Local Skills (`full` / `--with-skills`):** `.claude/skills/dot{init,plan,build,review,sync,fix}/SKILL.md`

## 6 Standalone Skills (Single-Layer, Token-Efficient)

| Purpose | Claude Plugin Command | Local npm CLI Command | Key Design & Guardrails |
| :--- | :--- | :--- | :--- |
| Scan repo & fill core docs | `/dotvibing:init` | `/dotinit` | Single-layer repo scan; creates missing `rules/`, plan template, and `gotchas.md`, never overwrites them |
| Write structured plan | `/dotvibing:plan` | `/dotplan` | Locks source edits + 5-Point Plan Quality Gate (Behavior-Scoped Verifiability Gate) |
| Build a request, a plan, or review fixes | `/dotvibing:build` | `/dotbuild` | Mode A: `dotbuild review` / PR-MR comments; Mode B: any request, no plan needed; Mode C: plan. All with cleanup + Targeted Proof |
| Audit local diff or PR/MR | `/dotvibing:review` | `/dotreview` | 7 dimensions in every round (rules, Clean Code Ch. 17, security, ...) with a Coverage table as proof, multi-round Review Ledger (`.claude/reviews/latest.md`) |
| Sync docs & gotchas | `/dotvibing:sync` | `/dotsync` | Minimal targeted updates |
| Diagnose & fix bug | `/dotvibing:fix` | `/dotfix` | Checks `gotchas.md` first + regression test |

Each skill works on its own. You can build without a plan, or review a PR that has no plan, no earlier build, and no `.claude/` files. A skill uses those files when they exist and says what was missing when they do not.

### Multi-Round Review & Fix Loop

1. Run `/dotreview` (or `/dotreview #123` / `/dotreview !123`) — writes findings with IDs (`[R1-01]`) and status `[OPEN]` to `.claude/reviews/latest.md`.
2. Run `/dotbuild review` — fixes `[OPEN]` Critical/Major items and marks them `[FIXED_BY_BUILD]`.
3. Run `/dotreview` again (Round 2+) — re-verifies `[FIXED_BY_BUILD]` items to `[VERIFIED]`, leaves `[VERIFIED]` and `[WONTFIX]` items alone, and audits the full diff again across all 7 dimensions.

Every round ends with a `## Coverage` table in the ledger: one row per project rule, Clean Code group, and security group, each with finding IDs or what was checked. A missing row means that check was not done.

`latest.md` always holds the most recent review. When you review something else, the previous ledger is kept next to it (for example `mr-12.md`) and picked up again when you return to it.

## Automated npm Release Setup (GitHub Actions)

This repository includes `.github/workflows/publish-npm.yml` to automatically detect a new version on `main`, run `npm test`, publish `packages/cli` to npm via OIDC, and create git tag `vX.Y.Z`.

### One-Time Setup (Trusted Publisher / OIDC — No `NPM_TOKEN` Needed)

1. Open `https://www.npmjs.com/package/dotvibing/access` → **Trusted Publisher** → select **GitHub Actions**.
2. Fill in:
   - **Organization or user:** `tdmadc107`
   - **Repository:** `dotvibing`
   - **Workflow filename:** `publish-npm.yml`
   - **Environment name:** *(leave blank)*
   - **Allowed actions:** check **Allow npm publish**
3. Click **Set up connection** (and optionally set **Publishing access** to *Require two-factor authentication and disallow tokens* for maximum security).

### Releasing a New Version

1. Bump the version in lockstep across root `package.json`, `packages/cli/package.json`, and `packages/claude-plugin/.claude-plugin/plugin.json`:
   ```bash
   npm run version:bump -- 0.1.1
   ```
2. Commit and push (or merge) to `main` — GitHub Actions automatically verifies version parity, runs `npm test`, publishes to npm via OIDC, and creates tag `v0.1.1`:
   ```bash
   git add package.json packages/cli/package.json packages/claude-plugin/.claude-plugin/plugin.json
   git commit -m "chore(release): v0.1.1"
   git push origin main
   ```

## Local Development

```bash
npm run sync            # Sync templates/, README.md, and dot* skills into packages/cli/assets/
npm test                # Run full positive + negative verification suite
claude plugin validate ./packages/claude-plugin
```

## License

MIT
