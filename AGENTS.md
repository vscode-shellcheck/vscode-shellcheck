# Agent guide

## Where to read

Read the relevant guide before changing an area:

- Building, testing, CI, or releases: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Domain terms and invariants: [`docs/domain/overview.md`](docs/domain/overview.md)
- Path matching, glob patterns, or workspace-folder boundaries: [`docs/domain/paths.md`](docs/domain/paths.md)
- Runtimes, web twins, or shared `src/` code bundled for the browser: [`docs/domain/web-and-wasm.md`](docs/domain/web-and-wasm.md)
- Writing or debugging tests: [`docs/domain/tests.md`](docs/domain/tests.md)
- Adding or editing translations: [`l10n/README.md`](l10n/README.md)
- Opening a PR or answering a review: [`docs/domain/review-conventions.md`](docs/domain/review-conventions.md)

## Commits and PRs

- semantic-release builds `CHANGELOG.md` from commit subjects (Conventional Commits, see `common.release.config.js`), so each subject is a specific, user-facing changelog sentence.
- When the runtime exposes an exact model ID, end AI-authored commits with a `Model: <runtime-model-id>` trailer; omit it rather than guessing.
- A PR with one user-facing change is squashed; its title becomes the entry. A PR with several keeps one commit per change and is merged with **Rebase and merge**; fold test and docs commits into the change they belong to.
- PRs target `master`. Split large work into stacked PRs.
- Open pull requests as drafts (`gh pr create --draft`) and let the user mark them ready for review.

## Code

- Logging is inline `logging.*` calls at the event site. Keep state, timers, and test hooks that exist only to feed logs out of the code; log output has no tests.
- A comment states the non-obvious reason. The code already says what it does.

## Workspace Trust

The extension keeps working in Restricted Mode (`untrustedWorkspaces.supported` is `"limited"`), so an untrusted workspace must never decide what runs on the user's machine:

- A setting that picks a program to run, or a file to load as code, is listed in `capabilities.untrustedWorkspaces.restrictedConfigurations`, and VS Code then gives the extension only the user's value. Today that is `shellcheck.executablePath`.
- Workspace files are data: the document's text, `.shellcheckrc` and `source`d scripts are read, never executed, imported or `require`d.
- The native runtime spawns ShellCheck through `execa` without a shell, so a setting's values stay arguments. `shellcheck.customArgs` is unrestricted only because no ShellCheck flag runs a program or writes a file; restrict it if one ever does.
- Anything else that needs trust checks `vscode.workspace.isTrusted` before running and hides its UI behind the `isWorkspaceTrusted` context key, and the `untrustedWorkspaces` description says what Restricted Mode turns off.
- Every restricted setting has a case in `test/workspace-trust.test.ts`, which runs in Restricted Mode; [`CONTRIBUTING.md`](CONTRIBUTING.md#tests) explains its runner.

## Docs

- `README.md` is the Marketplace page: user-facing features and settings only. Contributor material goes in `CONTRIBUTING.md`, and the extension API in `doc/API.md`.
- When a document or path you rely on is stale or wrong, fix it in the same PR.
- Documents under `docs/plans/` are historical design notes and evidence, not current authority.

## Localization

- User-facing strings go through `vscode.l10n.t()` at runtime, and `package.json` contributions are `%key%` placeholders defined in `package.nls.json`. Regenerate `l10n/bundle.l10n.json` after runtime string changes (`CONTRIBUTING.md#localization`); CI fails while it is stale.
- Logs, the Collect Diagnostics report, ShellCheck's own output and the walkthrough SVGs stay English. So do `Error.message` strings, which are logged too: a notification translates its own wording and passes the message in as `{0}`.
- Every language follows the English files in the same change. Rewording, re-meaning, or removing an English string means updating or deleting that key in every `package.nls.<locale>.json` and `l10n/bundle.l10n.<locale>.json` ([`l10n/README.md`](l10n/README.md)).

## Tests

While iterating, build once and run only the affected suite ([`CONTRIBUTING.md`](CONTRIBUTING.md#tests) lists the commands and labels, and [`docs/domain/tests.md`](docs/domain/tests.md) has the test rules). Run the full `npm test` once before opening the PR.

## Code Review Rules

Report only P0 and P1 findings; skip style, nits, P2+, and checks CI already enforces.

- **P0:** security issues, Workspace Trust bypass, untrusted workspace execution, or data/file corruption.
- **P1:** likely shipped breakage, native/wasm/web parity regression, or stale-text edit corruption.
