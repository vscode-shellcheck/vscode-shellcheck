import { defineConfig, type BindlBinaryTest } from "bindl";
// JSON, not a .ts module: bindl compiles only this file, so Node has to be
// able to load whatever it imports as is.
import shellcheck from "./src/shellcheck-version.json" with { type: "json" };

const { version } = shellcheck;
const releaseUrl = `https://github.com/koalaman/shellcheck/releases/download/v${version}/shellcheck-v${version}`;

const unixTest: BindlBinaryTest = {
  command: "./shellcheck --version",
  expectedOutputContains: `version: ${version}`,
};

const windowsTest: BindlBinaryTest = {
  command: ".\\shellcheck.exe --version",
  expectedOutputContains: `version: ${version}`,
};

export default defineConfig({
  binaries: [
    {
      platform: "linux",
      arch: "x64",
      url: `${releaseUrl}.linux.x86_64.tar.xz`,
      stripComponents: 1,
      tests: [unixTest],
    },
    {
      platform: "linux",
      arch: "arm",
      url: `${releaseUrl}.linux.armv6hf.tar.xz`,
      stripComponents: 1,
      tests: [unixTest],
    },
    {
      platform: "linux",
      arch: "arm64",
      url: `${releaseUrl}.linux.aarch64.tar.xz`,
      stripComponents: 1,
      tests: [unixTest],
    },
    {
      platform: "darwin",
      arch: "x64",
      url: `${releaseUrl}.darwin.x86_64.tar.xz`,
      stripComponents: 1,
      tests: [unixTest],
    },
    {
      platform: "darwin",
      arch: "arm64",
      url: `${releaseUrl}.darwin.aarch64.tar.xz`,
      stripComponents: 1,
      tests: [unixTest],
    },
    {
      platform: "win32",
      arch: "x64",
      url: `${releaseUrl}.zip`,
      tests: [windowsTest],
    },
    {
      platform: "win32",
      arch: "arm64",
      url: `${releaseUrl}.zip`,
      tests: [windowsTest],
    },
  ],
});
