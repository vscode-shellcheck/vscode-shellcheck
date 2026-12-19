import assert from "node:assert";
import { FileMatcher } from "../src/utils/filematcher.js";

suite("FileMatcher", () => {
  test("excludes a path that matches an enabled pattern, relative to the workspace folder", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/*.zsh": true });

    assert.strictEqual(matcher.excludes("/ws/src/script.zsh", "/ws"), true);
    assert.strictEqual(matcher.excludes("/ws/src/script.sh", "/ws"), false);
  });

  test("ignores patterns set to false", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/*.zsh": true, "**/*.sh": false });

    assert.strictEqual(matcher.excludes("/ws/script.zsh", "/ws"), true);
    assert.strictEqual(matcher.excludes("/ws/script.sh", "/ws"), false);
  });

  test("matches a file outside the workspace by its absolute path", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/tmp/*.sh": true });

    assert.strictEqual(matcher.excludes("/tmp/script.sh"), true);
    assert.strictEqual(matcher.excludes("/home/script.sh"), false);
  });

  test("wildcards match dot files", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/*.sh": true });

    assert.strictEqual(matcher.excludes("/ws/.hidden.sh", "/ws"), true);
  });

  test("extglob !(*.*) matches files without an extension, but not dot files", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/!(*.*)": true });

    assert.strictEqual(matcher.excludes("/ws/Makefile", "/ws"), true);
    assert.strictEqual(matcher.excludes("/ws/script.sh", "/ws"), false);
    assert.strictEqual(matcher.excludes("/ws/.bashrc", "/ws"), false);
  });

  // Regression: #2090. VS Code gives `d:` for a file and the folder has `D:`.
  test("a folder-relative pattern matches when only the drive letter's case differs", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "ignored/**": true });

    const excluded = matcher.excludes(
      "d:\\proj\\ignored\\script.sh",
      "D:\\proj",
    );

    assert.strictEqual(excluded, true);
  });

  // Regression: #2097. `D:\\proj` is a string prefix of `D:\\project`.
  test("a file in a folder whose name only starts with the workspace folder's matches by its absolute path", () => {
    const matcher = new FileMatcher();
    const file = "D:\\project\\ignored\\script.sh";

    matcher.configure({ "ect/**": true });
    assert.strictEqual(matcher.excludes(file, "D:\\proj"), false);

    matcher.configure({ "D:/project/**": true });
    assert.strictEqual(matcher.excludes(file, "D:\\proj"), true);
  });

  // Regression: #2097.
  test("a POSIX sibling of the workspace folder is not treated as inside it", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "x/**": true });

    assert.strictEqual(matcher.excludes("/wsx/script.sh", "/ws"), false);
  });

  test("a folder-relative pattern matches when the workspace folder is a drive root", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "ignored/**": true });

    const excluded = matcher.excludes("d:\\ignored\\script.sh", "D:\\");

    assert.strictEqual(excluded, true);
  });

  test("backslash paths match the same patterns as forward-slash paths", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/*.zsh": true, "**/folder/**/*.sh": true });

    assert.strictEqual(
      matcher.excludes("C:\\proj\\src\\script.zsh", "C:\\proj"),
      true,
    );
    assert.strictEqual(
      matcher.excludes("C:\\proj\\src\\script.sh", "C:\\proj"),
      false,
    );
    assert.strictEqual(
      matcher.excludes("C:\\proj\\folder\\nested\\hook.sh", "C:\\proj"),
      true,
    );
  });

  test("an empty path is excluded", () => {
    const matcher = new FileMatcher();
    matcher.configure({});

    assert.strictEqual(matcher.excludes(""), true);
  });

  test("no enabled patterns excludes nothing", () => {
    const matcher = new FileMatcher();
    matcher.configure({});

    assert.strictEqual(matcher.excludes("/ws/script.sh", "/ws"), false);
  });

  test("configure replaces the previous patterns", () => {
    const matcher = new FileMatcher();
    matcher.configure({ "**/*.zsh": true });
    assert.strictEqual(matcher.excludes("/ws/script.zsh", "/ws"), true);

    matcher.configure({ "**/*.fish": true });
    assert.strictEqual(matcher.excludes("/ws/script.zsh", "/ws"), false);
    assert.strictEqual(matcher.excludes("/ws/script.fish", "/ws"), true);
  });
});
