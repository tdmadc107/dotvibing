---
name: plan
description: Design a structured implementation plan grounded in .claude/ context files, evaluate a 5-point Plan Quality Gate, and save it to .claude/plans/ without modifying source code.
disallowed-tools: Edit, NotebookEdit
---

# Plan Feature or Refactor

Create a concrete, architecture-aligned specification and validate it against the Plan Quality Gate before any code is written.

## Works on Its Own

This skill never needs another skill to have run first. A missing plan, review, or `.claude/` file is not a reason to stop, to ask for confirmation, or to send the user to another skill. Work from the user's request and the code, follow every step that still applies, and name what was missing in one line of the final response.

## Guardrails

- **Do not edit source code.** You may only write the plan document inside `.claude/plans/`. The Edit tool is turned off while planning, so to change the plan, write the whole file again with the Write tool.
- Keep the plan concise, actionable, and grounded strictly in verified repository files.

## Steps

1. **Load project context first:**
   - Read `.claude/CONTEXT.md`, `.claude/ARCHITECTURE.md`, `.claude/DESIGN.md`, and `.claude/learnings/gotchas.md`. Skip the ones that do not exist and take the same facts from the code.
   - Inspect only the source files relevant to the user's request.
2. **Draft the plan** following `.claude/plans/_template.md` (if there is none, use the sections Goal, Scope, Affected Files & Modules, Implementation Steps, Verification Plan, Risks & Rollback, and Plan Quality Gate, under a header with `Date` and `Status`) and save to `.claude/plans/YYYY-MM-DD-<short-kebab-slug>.md`.
3. **Run the 5-Point Plan Quality Gate (Pass/Fail) before finalizing:**
   - **1. Grounding Gate:** Every file path, symbol, and command in the plan is verified to exist in the repo.
   - **2. Architecture & Design Gate:** No boundary violations against `ARCHITECTURE.md`, no drift from `DESIGN.md`, and no repeat of `learnings/gotchas.md`. Where these files do not exist, check against the structure and conventions in the code; a missing file never fails this gate.
   - **3. Scope & Simplicity Gate:** Clear In/Out scope; simplest viable design without speculative abstractions or unrelated refactors.
   - **4. Verifiability Gate (Behavior-Scoped):**
     - *Layer 1 (Static):* List `lint` and `typecheck` if configured in the repo.
     - *Layer 2 (Targeted Proof):* Match verification to change type — Logic/API/Bug fix: 1–3 concrete `input -> expected output` scenarios + targeted test file (or smoke command if no test runner exists); UI/Styling: observable visual/interactive states (do NOT mandate unit-test theater); Config/CLI/Packaging: concrete smoke/validator command (require full `build` ONLY if bundling, SSR/SSG, routing, or packaging is affected).
     - *Automatic FAIL if:* verification only says vague "run tests/build", demands full `build` for unrelated edits, or invents a test framework not present in the repo.
   - **5. Risk & Reversibility Gate:** Risks, breaking changes, and rollback/mitigation path are explicitly stated.
4. **Enforce blocking rule:**
   - If **any gate FAILS** (e.g., unresolved ambiguity or architectural conflict), set `Status: Blocked` in the plan file and list the failing gate(s) plus up to 3 concise questions for the user.
   - If **all 5 gates PASS**, set `Status: Draft` and summarize the plan path, key trade-offs, and gate result in 3–5 lines for user approval.
