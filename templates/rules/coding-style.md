# Coding Style Rules

- Follow the repository's configured linter and formatter; never disable lint rules without a short inline reason.
- Keep functions focused and small; extract helpers when logic repeats or nesting exceeds 3 levels.
- Use descriptive names aligned with `.claude/CONTEXT.md` domain terminology.
- Handle edge cases and errors explicitly; avoid silent `catch` blocks.
- Write comments to explain *why* a non-obvious decision exists, not *what* the syntax does.
