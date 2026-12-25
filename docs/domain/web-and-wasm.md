# Web and WebAssembly

The design is in `docs/plans/web-extension.md` (web twins, licensing, isolation) and `docs/plans/wasm-runtime-workspace-fs.md` (file access, mounts). `docs/plans/wasm-runtime.md` is superseded. This note holds only what changed after those plans, and what they don't say.

## Changed since the plans

- `shellcheck.runtime` defaults to `auto`, not `native`. The extension does not write a runtime at startup, because Settings Sync would carry `wasm` from the web to desktop.
- `shellcheck.runTimeout` and `shellcheck.maxConcurrentRuns` apply to both runtimes. `0` means the runtime's default: a 30 s timeout on both, and no run limit on native or 2 on wasm.
- Wasm runs use a pool of workers, not one. The default stays low because each worker can hold 125 to 160 MiB.

## Shared code and web twins

- Everything `src/extension.ts` imports is also bundled for the browser, including its dependencies. Put Node-only code in a module with a web twin, following `docs/plans/web-extension.md` section 4.1.
- When you change what a module with a `.web.ts` twin exports, change the twin too. `npm run build` checks both bundles.
- `nativeRuntime` is `undefined` on the web. Use `nativeRuntime!` only where the runtime is known to be native.

## When adding a feature

- Decide what it does on native, on wasm and on the web. If it works on only one, say so in the setting's description.
- Reach files through `vscode.workspace.fs`, and take path parts from `Uri.path`, which is POSIX for every scheme.
- Let the lint gate decide what can be linted. A separate `scheme === "file"` check drops documents that wasm can lint.
