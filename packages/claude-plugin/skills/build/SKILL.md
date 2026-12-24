---
name: build
description: Implement an approved plan from .claude/plans/ or fix open findings from .claude/reviews/latest.md / PR-MR comments while enforcing the project's rule files and Targeted Proof verification.
argument-hint: "[plan path | review | PR/MR ref]"
---

# Build From Plan or Fix Review Findings

Execute an approved plan cleanly or resolve review findings without test theater or wasteful builds.

## Steps

1. **Select execution mode from the arguments the user passed:**
   - **Mode A — Fix Review Findings** (if the argument is `review`, the `fix-review` flag, or a PR/MR ref `#123` / `!123`):
     - For `review` / `fix-review`: Read `.claude/reviews/latest.md` (or the latest review report in this conversation) and collect all `[OPEN]` **Critical** and **Major** items (include **Minor** only if explicitly requested).
     - For a PR/MR ref: Use the GitHub CLI (PR) or GitLab CLI (MR) to view that PR/MR with its comments and list the unresolved review comments.
   - **Mode B — Build From Plan (default):**
     - If the argument names a plan file, read it; otherwise pick the most recent `Approved` or `Draft` plan in `.claude/plans/`.
     - If no plan exists: for a small 1–2 file task, ask confirmation to proceed directly; for larger tasks, advise running `/dotvibing:plan` first.
     - If the plan has `Status: Blocked` or failed Quality Gates, stop immediately and report the blockers instead of coding.
2. **Load rules:** Read the project's coding-style and testing rule files (in the `rules` folder inside `.claude/`), plus `.claude/DESIGN.md` if touching UI/API/DB.
3. **Implement incrementally:**
   - Follow the plan steps (or review findings) strictly. Keep diffs focused and avoid speculative abstractions or unrelated refactors.
   - If you hit an unexpected architectural conflict, pause and inform the user instead of silently diverging.
4. **Clean up & verify strictly per Verifiability Gate:**
   - Before finishing, remove temporary debug logs (console logging, print statements), unused imports, and commented-out code.
   - Run configured Static Checks (`lint`, `typecheck`).
   - Execute only the **Targeted Behavioral Proof** specified in the plan (or targeted check for the fixed review items). Do **not** write tautological tests for pure styling/configuration edits, and do **not** run a slow full `build` unless explicitly required.
   - Fix any real failures before finishing.
5. **Update ledger / plan status:**
   - **Mode A:** In `.claude/reviews/latest.md`, change each resolved item from `[OPEN]` to `[FIXED_BY_BUILD]` with a 1-line note of what changed (never mark `[VERIFIED]` — only review may verify and close).
   - **Mode B:** Check off completed steps (`- [x]`) and set `Status: Done` in the plan file.
