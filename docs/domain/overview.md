# Domain overview

A VS Code extension that runs [ShellCheck](https://github.com/koalaman/shellcheck) on open shell scripts and shows its findings as diagnostics, quick fixes and Fix All. It runs on desktop, on remote hosts and in VS Code for the Web.

## Terms

- **Native runtime:** spawns a `shellcheck` program, bundled or from `shellcheck.executablePath`. Desktop and remote hosts only.
- **Wasm runtime:** runs ShellCheck as WebAssembly in a worker. It reads files through `vscode.workspace.fs`, so it also covers virtual workspaces.
- **`auto`:** the default `shellcheck.runtime`: native, or wasm on the web. It does not fall back to wasm when the native program is missing.
- **Virtual workspace:** every folder has a scheme other than `file:`. "Web" and "virtual workspace" are different conditions; a desktop window can open a virtual workspace.
- **Lint gate:** `src/lint-gate.ts`, the one place that decides whether a document is linted and, if not, why.
- **Web twin:** `x.web.ts`, which replaces `x.ts` in the web bundle.

## Always true

- Results match the ShellCheck command line with the same configuration. A different default, such as `external-sources`, is a request for ShellCheck itself.
- Extension-only options are VS Code settings, not keys in `.shellcheckrc` or `.editorconfig`. Behavior ShellCheck itself could own, such as new fixes, is proposed to ShellCheck first.
- The extension lints shell languages only. Other formats (workflow files, Jinja templates) belong to other extensions, which register through the API in `doc/API.md`.
- Each platform `.vsix` bundles that platform's ShellCheck binary. The universal `.vsix` has only the WebAssembly build, so the native runtime there falls back to `shellcheck` on `PATH`. The extension never downloads one.
- An existing setting value keeps working. Replace a name by supporting both.
- Design requirement: an edit applies only to the text ShellCheck was given. Not every code action guarantees this yet.

## More

- `docs/domain/paths.md`: read it before changing path matching, glob patterns, or workspace-folder boundaries.
- `docs/domain/web-and-wasm.md`: read it before changing a runtime, adding a dependency, or touching shared `src/` code.
- `docs/domain/tests.md`: read it before writing or debugging tests.
- `docs/domain/review-conventions.md`: read it before opening a PR or answering a review.
