# Tests

Applies to `test/**`. Build and run commands and test labels live in [`CONTRIBUTING.md`](../../CONTRIBUTING.md#tests).

- Run a suite that lints on both runtimes, by looping over `RUNTIMES` from `test/helpers.ts`.
- Wait for a finding only the current text and settings can produce, not for any diagnostics. A lint from opening the empty document, or one still queued, can finish later.
- `waitForDiagnostics` counts only a new change. Pass `acceptCurrent` when the lint may already have finished.
- Fix a flaky test's race. Don't add `.retries()`.
- Assert the precondition when a suite could pass without testing anything, as `workspace-trust.test.ts` does with `isTrusted`.
- Tests that stand in a shell script for `shellcheck` are skipped on Windows.
- Test real behavior and boundaries, including failure paths. Avoid shallow tests: source-string or regex assertions, mock-call-only checks, and duplicates that cannot catch a behavioral regression.
- Extend the owning suite instead of creating a new test file for each small fix.
