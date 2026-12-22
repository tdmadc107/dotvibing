# Plan: [Feature or Task Title]

- **Date:** YYYY-MM-DD
- **Status:** Draft | Blocked | Approved | In Progress | Done
- **Related Docs Checked:** `CONTEXT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `learnings/gotchas.md`

## 1. Goal

[Clear 1–3 sentence description of the desired outcome.]

## 2. Scope

- **In Scope:**
  - [Item 1]
- **Out of Scope:**
  - [Item 1]

## 3. Affected Files & Modules

- `[path/to/file]` — [What changes and why]

## 4. Implementation Steps

- [ ] Step 1: [Concrete step]
- [ ] Step 2: [Concrete step]
- [ ] Step 3: [Targeted verification]

## 5. Verification Plan (No Generic "Run Test/Build")

- **Static Checks (if configured in repo):** `[exact lint / typecheck commands]`
- **Targeted Behavioral Proof:**
  - *Change Type:* Logic / API / Bug Fix | UI / Styling | Config / CLI / Packaging
  - *Observable Scenarios:* `[Concrete input -> expected output, edge case, or UI state]`
  - *Exact Command / Check:* `[Targeted test file, smoke command, or manual UI check; full build ONLY if bundling/SSR/routing/packaging is affected]`

## 6. Risks & Rollback

- [Risk, breaking change, or rollback note]

## 7. Plan Quality Gate

- [ ] **Grounding Gate:** All referenced file paths and symbols verified in repo.
- [ ] **Architecture & Design Gate:** Aligned with `ARCHITECTURE.md`, `DESIGN.md`, and `learnings/gotchas.md`.
- [ ] **Scope & Simplicity Gate:** Clear In/Out scope, no speculative abstractions or unrelated refactors.
- [ ] **Verifiability Gate:** Concrete Static + Targeted Proof defined (no vague "run test/build", no invented test frameworks).
- [ ] **Risk & Reversibility Gate:** Key risks, breaking changes, and rollback path noted.
