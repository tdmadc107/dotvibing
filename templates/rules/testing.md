# Testing Rules

- Every new behavior or bug fix must include an automated test covering the happy path and key edge cases.
- Keep unit tests deterministic (no flaky network or wall-clock dependencies).
- Run the relevant test suite after edits and report exact pass/fail results.
- Never delete or weaken existing tests just to make a build pass.
