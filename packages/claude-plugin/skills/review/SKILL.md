---
name: review
description: Run a code review of local diff, branch range, or GitHub PR / GitLab MR using Clean Code Ch. 17 heuristics and a multi-round Review Ledger in .claude/reviews/latest.md.
argument-hint: "[PR/MR number, URL, branch range, or empty for local diff]"
disallowed-tools: Edit, NotebookEdit
---

# Code Review (Local Diff, PR/MR & Multi-Round Ledger)

Audit changes without touching source code and track multi-round fixes in `.claude/reviews/latest.md`.

## Guardrails

- **Never edit source code.** You may only write the review ledger to `.claude/reviews/latest.md`.

## Steps

1. **Resolve review target from the arguments the user passed:**
   - **GitHub PR** (`#123`, `123`, or a pull request URL): Use the GitHub CLI to view the PR's title, body, base branch, head branch, and changed files, then get its full diff.
   - **GitLab MR** (`!123`, `mr 123`, or a merge request URL): Use the GitLab CLI to view the MR's details, then get its full diff.
   - **Branch / commit range** (e.g. `main...HEAD`): Use Git to list the commits in the range (one line each) and get the diff of the range.
   - **Empty (default):** Use Git to check the working tree status, the unstaged diff, and the staged diff (if anything is staged).
   - **Fallback:** If the GitHub or GitLab CLI is unavailable or not signed in, use Git to fetch the remote branches and diff the head branch against its merge base with the base branch.
2. **Check `.claude/reviews/latest.md` for prior rounds:**
   - If the file exists and its `Target` matches the current target, increment `Round` (`N+1`) and enter **Re-verify + Regression Mode**:
     - Re-check every `[FIXED_BY_BUILD]` and `[OPEN]` item against the current diff -> mark `[VERIFIED]` if properly fixed, or keep `[OPEN]` with a short reason.
     - Audit newly modified lines for regressions or severe new issues only.
     - **Never re-open** items marked `[VERIFIED]` or `[WONTFIX]` (prevent infinite nitpick loops).
   - Otherwise, start fresh at `Round: 1`.
3. **Load project standards:** Read `.claude/ARCHITECTURE.md`, `.claude/DESIGN.md`, all rule files in the `rules` folder inside `.claude/`, and `.claude/learnings/gotchas.md`.
4. **Audit across 6 dimensions:**
   - **Correctness & Edge Cases:** Bugs, race conditions, null/empty states, swallowed exceptions, PR/MR scope mismatch against stated title/description.
   - **Clean Code (Robert C. Martin, Ch. 17 Smells & Heuristics):**
     - *Redundant & Dead Code (G5, G9, F4, C5):* Duplicated logic (DRY violations), unused imports/variables/params, dead functions, unreachable branches, commented-out code.
     - *Function Hygiene (F1–F3, G30, G31):* Functions doing more than one thing, too many parameters (`> 3`), boolean Flag Arguments, hidden side effects / temporal couplings, deep nesting.
     - *Clarity & Naming (N1–N7, G25, G29, C1–C3):* Cryptic/inconsistent names, magic numbers/strings, confusing negative conditionals, redundant or obsolete comments.
     - *Abstraction & Coupling (G6, G14, G36):* Wrong level of abstraction, Feature Envy across modules, speculative over-engineered wrappers.
   - **Architecture & Design Alignment:** Boundary violations or convention drift against `ARCHITECTURE.md` and `DESIGN.md`.
   - **Security:** Injection, login or permission bypass, exposure of sensitive values, unsafe input handling.
   - **Verification Quality:** Missing behavioral tests for non-trivial logic/bug fixes, or bloated/tautological test theater.
   - **Known Gotchas:** Any repeat of pitfalls logged in `learnings/gotchas.md`.
5. **Write `.claude/reviews/latest.md` & return compact summary:**
   - Set header fields (`Target`, `Round`, `Verdict`: `Approve`, `Approve with minor notes`, or `Request changes`).
   - Format each finding using this exact line shape:
     ```markdown
     - [ ] `[R<N>-01]` [Critical|Major|Minor] [OPEN|FIXED_BY_BUILD|VERIFIED|WONTFIX] `file:line` — issue & concrete fix
     ```
   - Return the concise report to the main conversation.
