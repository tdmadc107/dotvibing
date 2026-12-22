---
name: init
description: Scan the current repository and populate .claude/ core context files (CLAUDE.md, CONTEXT.md, ARCHITECTURE.md, DESIGN.md, DOCS.md) with verified codebase facts.
---

# Initialize Project Context

Populate or refresh the 5 core files inside `.claude/` based strictly on what exists in this repository.

## Steps

1. **Verify `.claude/` exists.** If any of the 5 core files (`CLAUDE.md`, `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DOCS.md`) are missing, create them first.
2. **Inspect the codebase** (read-only pass):
   - Read `README.md`, `package.json` (or `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`), and top-level config files.
   - Map the top 2–3 levels of directory structure and key entry points.
   - Check CI workflows, test scripts, and lint/build commands.
3. **Populate each file cleanly without overlap:**
   - `.claude/CLAUDE.md`: Fill verified build/test/lint commands and critical rules (keep under 150 lines).
   - `.claude/CONTEXT.md`: Summarize product purpose, tech stack, and domain terms found in the repo.
   - `.claude/ARCHITECTURE.md`: Document directory layout, module boundaries, and main data flow.
   - `.claude/DESIGN.md`: Record observable UI/API/DB/error-handling conventions found in code.
   - `.claude/DOCS.md`: List links, setup steps, and existing docs/ADRs found in the repo.
4. **Never fabricate facts.** Leave `[TBD]` placeholders for anything not verifiable from the codebase, and list them briefly in your final response.
