---
paths:
  - "src/utils/path.ts"
  - "src/utils/filematcher.ts"
  - "src/config-files.ts"
  - "src/runtime/native.ts"
  - "src/runtime/wasm/guest-path.ts"
  - "test/filematcher.test.ts"
  - "test/path.test.ts"
  - "test/guest-path.test.ts"
---

# Paths

- A prefix match needs a boundary: the path equals the folder, or the next character is `/`. Otherwise `D:/proj` claims `D:/project/x.sh`. Test that case.
- On Windows, VS Code gives a file's drive letter in lower case, and `getWorkspaceFolderPath` gives the folder's in upper case. Compare without the difference.
- picomatch reads `\` as an escape, so match in POSIX form.
- Files outside every workspace folder match `ignorePatterns` by absolute path; the README promises it.
