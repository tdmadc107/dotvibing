---
name: sync
description: Synchronize .claude/ARCHITECTURE.md, DOCS.md, CONTEXT.md, and learnings/gotchas.md with recent code changes so project docs stay accurate.
---

# Sync Project Documentation

Keep `.claude/` files aligned with the actual state of the codebase after completing work.

## Works on Its Own

This skill never needs another skill to have run first. A missing plan, review, or `.claude/` file is not a reason to stop, to ask for confirmation, or to send the user to another skill. Work from the user's request and the code, follow every step that still applies, and name what was missing in one line of the final response.

## Steps

1. **Inspect recent changes:** Use Git to check the working tree status and the last 5 commits (with changed-file stats and relevant diffs).
2. **Audit drift against `.claude/` files:**
   - `.claude/ARCHITECTURE.md`: Did folder structure, modules, data flow, or integrations change?
   - `.claude/DESIGN.md`: Were new UI design variables, API patterns, or schema conventions introduced?
   - `.claude/CONTEXT.md`: Did tech stack, scope, or priorities change?
   - `.claude/DOCS.md`: Are there new scripts, environment variables, ADRs, or completed plans to index?
   - `.claude/learnings/gotchas.md`: Were any non-obvious bugs or workarounds discovered?
3. **Apply minimal, targeted updates** only to files that actually drifted. Do not rewrite untouched sections. If one of these files does not exist, create it from what the code shows; create the gotchas log only when there is an entry to record.
4. **Report** which files were created or updated (or confirm everything is already in sync).
