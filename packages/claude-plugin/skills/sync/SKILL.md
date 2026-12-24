---
name: sync
description: Synchronize .claude/ARCHITECTURE.md, DOCS.md, CONTEXT.md, and learnings/gotchas.md with recent code changes so project docs stay accurate.
---

# Sync Project Documentation

Keep `.claude/` files aligned with the actual state of the codebase after completing work.

## Steps

1. **Inspect recent changes:** Use Git to check the working tree status and the last 5 commits (with changed-file stats and relevant diffs).
2. **Audit drift against `.claude/` files:**
   - `.claude/ARCHITECTURE.md`: Did folder structure, modules, data flow, or integrations change?
   - `.claude/DESIGN.md`: Were new UI design variables, API patterns, or schema conventions introduced?
   - `.claude/CONTEXT.md`: Did tech stack, scope, or priorities change?
   - `.claude/DOCS.md`: Are there new scripts, environment variables, ADRs, or completed plans to index?
   - `.claude/learnings/gotchas.md`: Were any non-obvious bugs or workarounds discovered?
3. **Apply minimal, targeted updates** only to files that actually drifted. Do not rewrite untouched sections.
4. **Report** which files were updated (or confirm everything is already in sync).
