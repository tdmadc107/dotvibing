---
name: build
description: Build a change straight from the user's request, from a plan in .claude/plans/, or from open findings in .claude/reviews/latest.md / PR-MR comments, while enforcing the project's rule files and Targeted Proof verification.
argument-hint: "[what to build | plan path | review | PR/MR ref]"
---

# Build a Request, a Plan, or Review Fixes

Implement the change cleanly, without test theater or wasteful builds.

## Works on Its Own

This skill never needs another skill to have run first. A missing plan, review, or `.claude/` file is not a reason to stop, to ask for confirmation, or to send the user to another skill. Work from the user's request and the code, follow every step that still applies, and name what was missing in one line of the final response.

## Steps

1. **Select execution mode from the arguments the user passed:**
   - **Mode A — Fix Review Findings** (if the argument is `review`, the `fix-review` flag, or a PR/MR ref `#123` / `!123`):
     - For `review` / `fix-review`: Read `.claude/reviews/latest.md` (or the latest review report in this conversation) and collect all `[OPEN]` **Critical** and **Major** items (include **Minor** only if explicitly requested).
     - For a PR/MR ref: Use the GitHub CLI (PR) or GitLab CLI (MR) to view that PR/MR with its comments and list the unresolved review comments. No review ledger is needed for this.
     - If there are no findings anywhere (no ledger, no report, none in the user's message), say so in one line and ask what to fix.
   - **Mode B — Build a Direct Request** (if the argument, or the conversation when there is no argument, describes what to build):
     - The request is the go-ahead, whatever its size. Do not ask for a plan or for confirmation, and do not write a plan file.
     - If a plan in `.claude/plans/` covers this same request, use its details. Ignore plans about anything else, whatever their status.
     - Before coding, settle the scope, the files to touch, and the **Targeted Behavioral Proof**: 1–3 concrete `input -> expected output` scenarios, or the observable state for UI and configuration. State them in a few lines and continue. For logic, API, and bug-fix changes in a repo that has tests, add these scenarios to the matching test file; a one-off script is not enough.
     - Ask only if the request can mean different things that lead to different code, and neither the repo nor the conversation settles it.
   - **Mode C — Build From Plan** (if the argument names a plan file, or there is no argument and the conversation just produced a plan or has no task):
     - Read the named plan; otherwise pick the most recent `Approved` or `Draft` plan in `.claude/plans/`. Running this skill on a `Draft` plan approves it.
     - If that plan has `Status: Blocked` or failed Quality Gates, stop and report its open questions instead of coding.
     - If there is no plan and no task, ask in one line what to build.
2. **Load rules:** Read the project's coding-style and testing rule files (in the `rules` folder inside `.claude/`), plus `.claude/DESIGN.md` if touching UI/API/DB. Where they do not exist, follow the conventions visible in the surrounding code and tests.
3. **Implement incrementally:**
   - Follow the request, plan steps, or review findings strictly. Keep diffs focused and avoid speculative abstractions or unrelated refactors.
   - If you hit an unexpected architectural conflict, pause and inform the user instead of silently diverging.
4. **Clean up & verify:**
   - Before finishing, remove temporary debug logs (console logging, print statements), unused imports, and commented-out code.
   - Run configured Static Checks (`lint`, `typecheck`).
   - Execute only the **Targeted Behavioral Proof** from the plan or from step 1 (or a targeted check for the fixed review items). Do **not** write tautological tests for pure styling/configuration edits, and do **not** run a slow full `build` unless explicitly required.
   - Fix any real failures before finishing.
5. **Update ledger / plan status, if there is one:**
   - **Mode A:** If the findings came from `.claude/reviews/latest.md`, change each resolved item from `[OPEN]` to `[FIXED_BY_BUILD]` with a 1-line note of what changed (never mark `[VERIFIED]` — only review may verify and close).
   - **Mode A, PR/MR comments:** List each comment with what you changed for it in the final response.
   - **Mode B:** Report the scope, the changed files, and the proof with its result. If a plan covered this same request, check off its steps and set its `Status: Done`; leave every other plan alone.
   - **Mode C:** Check off completed steps (`- [x]`) and set `Status: Done` in the plan file.
