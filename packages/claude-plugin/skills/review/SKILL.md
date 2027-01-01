---
name: review
description: Run a code review of local diff, branch range, or GitHub PR / GitLab MR using Clean Code Ch. 17 heuristics and a multi-round Review Ledger in .claude/reviews/latest.md.
argument-hint: "[PR/MR number, URL, branch range, or empty for local diff]"
disallowed-tools: Edit, NotebookEdit
---

# Code Review (Local Diff, PR/MR & Multi-Round Ledger)

Audit changes without touching source code and track multi-round fixes in `.claude/reviews/latest.md`.

## Works on Its Own

This skill never needs another skill to have run first. A missing plan, review, or `.claude/` file is not a reason to stop, to ask for confirmation, or to send the user to another skill. Work from the user's request and the code, follow every step that still applies, and name what was missing in one line of the final response.

## Guardrails

- **Never edit source code.** You may only write review ledgers inside `.claude/reviews/`; the current one is always `.claude/reviews/latest.md`. The Edit tool is turned off during a review, so to change the ledger, write the whole file again with the Write tool and keep every earlier item.
- **Every round audits the full diff across all 7 dimensions in step 4.** A later round changes how old items are handled, never how much is checked. Checking the change against its plan is one dimension of seven, not the whole review.
- **The review is not finished until every Coverage row in step 5 is filled** from files you listed and read in this round. Never reuse a file list, a file's content, or a row from memory of an earlier round.

## Steps

1. **Resolve review target from the arguments the user passed:**
   - **GitHub PR** (`#123`, `123`, or a pull request URL): Use the GitHub CLI to view the PR's title, body, base branch, head branch, and changed files, then get its full diff.
   - **GitLab MR** (`!123`, `mr 123`, or a merge request URL): Use the GitLab CLI to view the MR's details, then get its full diff.
   - **Branch / commit range** (e.g. `main...HEAD`): Use Git to list the commits in the range (one line each) and get the diff of the range.
   - **Empty (default):** Use Git to check the working tree status, the unstaged diff, the staged diff (if anything is staged), and every untracked file.
   - **Fallback:** If the GitHub or GitLab CLI is unavailable or not signed in, use Git to fetch the remote branches and diff the head branch against its merge base with the base branch.
   - **Then list every changed file, again in every round,** from Git or the PR/MR itself. Name untracked files one by one: Git's diff leaves them out, and its short status shows a new folder as a single line. Read each listed file's diff, or the whole file if it is new.
2. **Check `.claude/reviews/latest.md` for prior rounds:**
   - If the file exists but its `Target` is a different one, first copy it unchanged to another Markdown file in the same folder, named after that target: `mr-12`, `pr-34`, or `local-diff`, for example. Its open and declined items are still needed. Then, if a saved ledger for the current target exists in that folder, continue from it as the prior round.
   - If there is a prior round for the current target, increment `Round` (`N+1`) and carry the old items over:
     - Re-check every `[FIXED_BY_BUILD]` and `[OPEN]` item against the current code -> mark `[VERIFIED]` if properly fixed, or keep `[OPEN]` with a short reason.
     - Keep `[VERIFIED]` and `[WONTFIX]` lines unchanged and do not raise the same point again. If a `[VERIFIED]` problem is back in the code, add a new item that names the old ID.
   - Otherwise, start fresh at `Round: 1`.
   - **In both cases, do steps 3–5 in full.** Earlier rounds can have missed whole dimensions, so never limit a round to changed lines, old items, or severe issues.
3. **Load project standards:** Read `.claude/ARCHITECTURE.md`, `.claude/DESIGN.md`, all rule files in the `rules` folder inside `.claude/`, `.claude/learnings/gotchas.md`, and the plan in `.claude/plans/` that this change implements (if there is one). If a file is missing or still an unfilled template, say so in its Coverage row and in your reply, and run that check against the conventions visible in the code. Without a plan, judge the business rules by the PR/MR title and description, the code, and its tests. Missing files are not findings and do not change the verdict.
4. **Audit the full diff across 7 dimensions.** Each bullet and group below becomes a Coverage row in step 5, so check every one of them, not only the ones that look relevant:
   - **Project Rules:** Check the diff against every bullet of every rule file.
   - **Clean Code (Robert C. Martin, Ch. 17 Smells & Heuristics):**
     - *Redundant & Dead Code (G5, G9, F4, C5):* Duplicated logic (DRY violations), unused imports/variables/params, dead functions, unreachable branches, commented-out code.
     - *Function Hygiene (F1–F3, G30, G31):* Functions doing more than one thing, too many parameters (`> 3`), boolean Flag Arguments, hidden side effects / temporal couplings, deep nesting.
     - *Clarity & Naming (N1–N7, G25, G29, C1–C3):* Cryptic/inconsistent names, magic numbers/strings, confusing negative conditionals, redundant or obsolete comments.
     - *Abstraction & Coupling (G6, G14, G36):* Wrong level of abstraction, Feature Envy across modules, speculative over-engineered wrappers.
   - **Security:**
     - *Injection:* Untrusted input reaching a query, shell command, file path, outgoing address, template, or regular expression.
     - *Access Control:* Missing login, role, or record-ownership checks; values from the client trusted without checking.
     - *Sensitive Values:* Hard-coded keys, private data in logs, internal details in error responses.
     - *Randomness & Crypto:* Guessable codes, weak hashing, unsafe comparison of signatures.
     - *Dependencies & CI:* New or changed packages, workflow files, and build scripts.
   - **Architecture & Design Alignment:** Boundary violations or convention drift against `ARCHITECTURE.md` and `DESIGN.md`.
   - **Verification Quality:** Missing behavioral tests for non-trivial logic/bug fixes, or bloated/tautological test theater.
   - **Known Gotchas:** Any repeat of pitfalls logged in `learnings/gotchas.md`.
   - **Correctness & Business Rules:** Bugs, race conditions, null/empty states, swallowed exceptions, and mismatch with the plan or the stated PR/MR title and description.
5. **Write `.claude/reviews/latest.md` & return compact summary:**
   - Set header fields (`Target`, `Round`, `Files`: the number and names of all changed files from step 1, `Verdict`: `Approve`, `Approve with minor notes`, or `Request changes`). Use `Request changes` while any Critical or Major item is `[OPEN]`.
   - Write each finding as one list line with exactly these parts, in this order, separated by single spaces:
     1. an empty checkbox: `- [ ]`
     2. the ID, wrapped in backticks: `[R<N>-01]`, where `<N>` is the round and the number counts up
     3. the severity, no backticks: `[Critical]`, `[Major]`, or `[Minor]`
     4. the status, no backticks: `[OPEN]`, `[FIXED_BY_BUILD]`, `[VERIFIED]`, or `[WONTFIX]`
     5. one location, wrapped in backticks: `file:line`
     6. an em dash, then the issue and a concrete fix
   - Record **every** problem you noticed as a finding, including Minor ones. Never mention a problem only in chat. One finding may group the same smell in several places.
   - After the findings, write a `## Coverage (Round N)` section that replaces the one from the previous round. It is a Markdown table with two columns, `Check` and `Result`:
     - `Check` names the group and the item, such as `Rules / coding-style: no silent catch`, `Clean Code / Function Hygiene`, or `Security / Dependencies & CI`.
     - Required rows: one per bullet of each rule file, one per Clean Code group (4), one per Security group (5), then Architecture, Design, Verification Quality, Known Gotchas, and Correctness & Business Rules.
     - `Result` is the finding IDs (`R1-04`), or `clean:` plus the functions or files you checked (`clean: applyTax and parseRow have at most 3 params and no flags`), or `n/a:` plus the reason (`n/a: no package or workflow files in the diff`). A bare `clean` is not allowed.
6. **Self-check before replying:** List the changed files once more and compare them with `Files`, then compare the Coverage rows with the required list. If a file was not read, or a row is missing or has no evidence, do that check now and update the ledger.
7. **Report to the main conversation:** the verdict, the findings by severity, and one coverage line such as `Coverage: files 6/6, rules 13/13, clean code 4/4, security 5/5, other 5/5`.
