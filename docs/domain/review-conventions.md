# What reviews ask for

Taken from maintainer reviews. Commit, PR title and merge rules are in `AGENTS.md`.

## Correctness

- **Stale text.** A document can change between the lint and the edit. Check every file first, then build and apply the edit with no `await` in between. Compare text, not `document.version`: VS Code closes background documents, and a reopened one starts at version 1 again.
- **Dropped events.** If a batch operation holds back lints, remember what was asked for and lint when the hold ends, so diagnostics don't stay stale.
- **Failure is not a clean file.** Exit codes 0 and 1 are results; anything else is an error. Report disabled, skipped and failed files separately.
- **Fixes are whole.** One ShellCheck fix can be several `TextEdit`s, and applying half of it breaks the script. Fixes that conflict are skipped, never merged.
- **Messages claim only what is known.** Leave counts out when the user could have picked a subset.

## Design

- One rule, one implementation. A second copy of a check is replaced by the shared one, even across stacked PRs.
- `Linter` lints one document and updates its diagnostics. A batch feature keeps its state in its own controller, as `src/fix-all-controller.ts` does.
- A small dependency with one call site is replaced by plain code. A build or tooling change needs a benefit beyond a faster compile.
- A new file watcher starts opt-in, and a new limit starts at a default that changes nothing.

## Pull requests

- Fix each review comment with a regression test for the case it names, and check that the test fails without the fix.
- Check that the fix is pushed before replying that it is done. The maintainer rechecks the PR head.
- Put an extracted refactor or a bug found on the way in its own PR, and state the merge order.
- When a review asks for a convention these notes don't have yet, add it here in the same PR.
