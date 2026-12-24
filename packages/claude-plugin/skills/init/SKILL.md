---
name: init
description: Scan the current repository and populate .claude/ core context files (Claude Code's project memory file, CONTEXT.md, ARCHITECTURE.md, DESIGN.md, DOCS.md) with verified codebase facts.
---

# Initialize Project Context

Populate or refresh the 5 core files inside `.claude/` based strictly on what exists in this repository.

## Steps

1. **Verify `.claude/` exists.** If any of the 5 core files (Claude Code's project memory file, `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `DOCS.md`) are missing, create them first. The project memory file is the Markdown file Claude Code loads at the start of every session; keep it inside `.claude/` with its standard name.
2. **Inspect the codebase** (read-only pass):
   - Read `README.md`, the project manifest (Node.js, Python, Go, Rust, Java, or whichever the repo uses), and top-level configuration files.
   - Map the top 2–3 levels of directory structure and key entry points.
   - Check CI workflows, test scripts, and lint/build commands.
3. **Populate each file cleanly without overlap:**
   - Project memory file (in `.claude/`): Fill verified build/test/lint commands and critical rules (keep under 150 lines).
   - `.claude/CONTEXT.md`: Summarize product purpose, tech stack, and domain terms found in the repo.
   - `.claude/ARCHITECTURE.md`: Document directory layout, module boundaries, and main data flow.
   - `.claude/DESIGN.md`: Record observable UI/API/DB/error-handling conventions found in code.
   - `.claude/DOCS.md`: List links, getting-started steps, and existing docs/ADRs found in the repo.
4. **Never fabricate facts.** Leave `[TBD]` placeholders for anything not verifiable from the codebase, and list them briefly in your final response.
