---
paths:
  - "src/**/*.ts"
---

# Code both builds share

- Everything `src/extension.ts` imports is also bundled for the browser. Put Node-only code in a module with a web twin, following `docs/plans/web-extension.md` section 4.1.
- When you change what a module with a `.web.ts` twin exports, change the twin too. `npm run build` checks both bundles.
- `nativeRuntime` is `undefined` on the web. Use `nativeRuntime!` only where the runtime is known to be native.
