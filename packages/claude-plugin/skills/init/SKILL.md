---
name: init
description: Scan the current repository and populate .claude/ core context files (Claude Code's project memory file, CONTEXT.md, ARCHITECTURE.md, DESIGN.md, DOCS.md) with verified codebase facts, and create any missing rule files, plan template, and gotchas log.
---

# Initialize Project Context

Populate or refresh the 5 core files based strictly on what exists in this repository, and create the workspace files the other skills read.

## Steps

1. **Check which of the 5 core files exist** (Claude Code's project memory file, `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DOCS.md`) and create the missing ones in `.claude/`.
   - The project memory file is the Markdown file Claude Code loads at the start of every session; always use its standard name. Keep a single one:
     - Already at the repository root: update it there and do not create a second one in `.claude/`.
     - Only in `.claude/`, or nowhere yet: use `.claude/`.
     - In both places: keep both, add to the one in `.claude/` only what the root one lacks, and point out the overlap in your final response.
   - Keep what people already wrote in any of these files. Replace only unfilled placeholders and facts the code now contradicts.
2. **Inspect the codebase** (read-only pass):
   - Read `README.md`, the project manifest (JavaScript, Python, Go, Rust, Java, or whichever the repo uses), and top-level configuration files.
   - Map the top 2–3 levels of directory structure and key entry points.
   - Check CI workflows, test scripts, lint/build commands, lint and format configuration, and the last 20 commit messages.
3. **Populate each file cleanly without overlap:**
   - Project memory file (where step 1 placed it): Fill verified build/test/lint commands, critical rules, and links to the other context files (keep under 150 lines).
   - `.claude/CONTEXT.md`: Summarize product purpose, tech stack, and domain terms found in the repo.
   - `.claude/ARCHITECTURE.md`: Document directory layout, module boundaries, and main data flow.
   - `.claude/DESIGN.md`: Record observable UI/API/DB/error-handling conventions found in code.
   - `.claude/DOCS.md`: List links, getting-started steps, and existing docs/ADRs found in the repo.
4. **Create the workspace files the other skills read, only if missing.** Never change one that already exists:
   - Three Markdown files in the `rules` folder inside `.claude/`, named `coding-style`, `testing`, and `git-workflow`: 4–6 short bullets each, every bullet checkable against a diff. Skip a topic that another file in that folder already covers. Take the bullets from what the repo shows. Where the repo shows nothing, use a common default and end that bullet with `(default, please confirm)`.
   - `.claude/plans/_template.md`: header lines `Date`, `Status` (`Draft | Blocked | Approved | In Progress | Done`), and `Related Docs Checked`; then the sections Goal, Scope (In Scope, Out of Scope), Affected Files & Modules, Implementation Steps (checkboxes), Verification Plan (static checks, targeted behavioral proof), Risks & Rollback, and Plan Quality Gate with one checkbox per gate: Grounding, Architecture & Design, Scope & Simplicity, Verifiability, Risk & Reversibility.
   - `.claude/learnings/gotchas.md`: a title, the entry format (`YYYY-MM-DD — Title: symptom → root cause → verified fix`), and an empty entries section.
   - `.gitignore`: add `.claude/reviews/` if it is not ignored yet, because review reports can describe unfixed weaknesses.
5. **Never fabricate facts.** Leave `[TBD]` placeholders for anything not verifiable from the codebase. In your final response, list the files you created, the `[TBD]` items, and the default rules to confirm.
