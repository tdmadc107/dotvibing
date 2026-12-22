# System Architecture

## High-Level Overview

[Briefly describe the architectural style, e.g., Modular Monolith, Clean Architecture, Monorepo CLI + Plugin, and how major components interact.]

## Directory Structure

```text
.
├── src/                # [Primary application source]
├── tests/              # [Automated test suites]
└── .claude/            # AI working context, rules, plans & learnings
```

## Module Boundaries & Data Flow

- **Entry Points:** [HTTP routes, CLI commands, workers, or UI pages]
- **Core Domain / Services:** [Where business logic lives and what it is allowed to import]
- **Data / External Layer:** [Database access, third-party APIs, file I/O]
- **Primary Flow:** `[Input] -> [Validation] -> [Domain Logic] -> [Persistence/Output]`

## External Integrations

| Service / Dependency | Purpose | Integration Point |
| :--- | :--- | :--- |
| [Service Name] | [What it does] | `[path/to/client]` |

## Architectural Invariants

1. [e.g., Domain modules must not import framework-specific HTTP objects.]
2. [e.g., All external inputs must be validated at the boundary.]
