---
name: fix
description: Systematically diagnose and fix a bug by checking .claude/learnings/gotchas.md first, reproducing root cause, adding a regression test, and logging the lesson.
---

# Systematic Bug Fix

Diagnose root cause cleanly and prevent regressions.

## Steps

1. **Check prior learnings first:** Read `.claude/learnings/gotchas.md` to see if this symptom or area has a known trap.
2. **Reproduce & isolate:**
   - Reproduce the issue the user described (via failing test, CLI command, or log trace).
   - Trace to the exact root cause — do not patch symptoms blindly.
3. **Implement minimal fix + regression test:**
   - Apply the smallest clean fix aligned with `.claude/ARCHITECTURE.md` and the project's rule files (in the `rules` folder inside `.claude/`).
   - Add or update an automated test that fails before the fix and passes after.
4. **Verify:** Run the relevant test suite and lint/typecheck.
5. **Record durable learning:** If the root cause was non-obvious or environment-specific, append a concise 1-line entry to `.claude/learnings/gotchas.md`.
