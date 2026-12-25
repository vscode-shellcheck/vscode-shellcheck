## [0.49.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.49.0...v0.49.1) (2026-12-25)

### Dependencies

* **deps:** bump serialize-javascript from 7.1.2 to 7.1.6 ([#2115](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2115)) ([4517470](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/45174706b4d81de4b1c0ae88588844ae3561de24))

## [0.49.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.8...v0.49.0) (2026-12-24)

### Features

* add file-wide ShellCheck disable quick fix ([#2102](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2102)) ([43004d7](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/43004d75408c0a2f8b18f340b2528d25b88c05cb))
* fix all auto-fixable issues in the workspace after a confirmation ([#2090](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2090)) ([afa4828](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/afa4828667a605f870d3c5b6832bdf097a4a8b86)), closes [#2097](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2097) [#2097](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2097) [#2093](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2093) [#2091](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2091) [#2093](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2093)

### Bug Fixes

* localize workspace Fix All in all eight supported languages ([2f381da](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2f381da071d798fb4e10021471847aaf0d70f83c))

### Performance Improvements

* shrink the desktop extension bundle by excluding the binary downloader and TypeScript compiler ([#2111](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2111)) ([81da303](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/81da303f0c24679ccc5d8420408450b03f53dde4))

## [0.48.8](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.7...v0.48.8) (2026-12-20)

### Bug Fixes

* apply folder-relative ignore patterns on Windows ([#2097](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2097)) ([72e6901](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/72e69012fdd5c3da20481576b867f25f7fd6084a)), closes [#2090](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2090) [#2090](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2090)

## [0.48.7](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.6...v0.48.7) (2026-12-18)

### Code Refactoring

* extract the lint gate and return lint results ([#2093](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2093)) ([55714be](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/55714be112845e2cf7e54b87a9e979f32cf5ad28)), closes [#2090](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2090)

## [0.48.6](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.5...v0.48.6) (2026-12-15)

### Bug Fixes

* skip partly overlapping fixes in fix all ([#2091](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2091)) ([95258b3](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/95258b314368b1e73ef8498e7493f68d697a8d83)), closes [#2090](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2090)

### Dependencies

* **deps:** update dependency @vscode-shellcheck/shellcheck-wasm to v0.4.0 ([#2083](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2083)) ([5d36061](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/5d3606106bed9ad87ccfc8bdf6cb122b16b8855f))

## [0.48.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.4...v0.48.5) (2026-12-03)

### Dependencies

* **deps:** bump @azure/msal-node and @azure/identity ([#2072](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2072)) ([3da4f1e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/3da4f1e1671fa7cd26e14d15c7ee2edcbe83a57b))
* **deps:** update dependency semver to ^7.8.6 ([#2064](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2064)) ([d61388c](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/d61388c87dc64f93b0eda40216f78507229a16cb))

## [0.48.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.3...v0.48.4) (2026-10-25)

### Dependencies

* **deps:** bump undici ([#2049](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2049)) ([71934a4](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/71934a4ce5adf2ff7933f2413210f37bc2ba92a6))
* **deps:** update dependency execa to ^10.2.1 ([#2046](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2046)) ([824577b](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/824577b46d89b651a00d9736a35d6d540fa5e5f9))

## [0.48.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.2...v0.48.3) (2026-10-22)

### Dependencies

* **deps:** bump markdown-it from 14.3.2 to 14.3.3 ([#2040](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2040)) ([8d6d29e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/8d6d29e1ff05a539afad43ea5630a176f5578c6a))
* **deps:** update dependency execa to ^10.2.0 ([#2035](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2035)) ([8e5c37e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/8e5c37e8c11b7c4fc1016fb7b7821b4a6b7e60c2))

## [0.48.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.1...v0.48.2) (2026-10-22)

### Bug Fixes

* stop showing a translation placeholder when installing on vscode.dev ([#2045](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2045)) ([83dd250](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/83dd2506852b33aaaff9615153c5a7fc66e5869a))

## [0.48.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.48.0...v0.48.1) (2026-10-13)

### Dependencies

* **deps:** update dependency execa to ^10.1.1 ([#2024](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2024)) ([de257e6](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/de257e6ac0e20071cd34d329cff591ae0bcc3ec5))

## [0.48.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.47.0...v0.48.0) (2026-10-11)

### Features

* let runTimeout and maxConcurrentRuns apply to the wasm runtime ([#2021](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2021)) ([34f89c1](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/34f89c1a84a75dad8a676aeee47aa28dfda589e1)), closes [#2020](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2020)

## [0.47.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.46.4...v0.47.0) (2026-10-11)

### Features

* add a default auto runtime: native on desktop, wasm on the web ([#2020](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2020)) ([933102f](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/933102f06c8175f76be34c319b00973c9a7540dd))

## [0.46.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.46.3...v0.46.4) (2026-10-09)

### Dependencies

* **deps:** remove remeda ([#2011](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2011)) ([9a38a55](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/9a38a550d7fca6d11b25ab0b09865a8179f35d16))

## [0.46.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.46.2...v0.46.3) (2026-10-09)

### Dependencies

* **deps:** replace minimatch with picomatch ([#2010](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/2010)) ([cdc27a3](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/cdc27a332282f11ea323c06de8190a523f3e99f5))

## [0.46.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.46.1...v0.46.2) (2026-10-09)

### Dependencies

* **deps:** update dependency @vscode-shellcheck/shellcheck-wasm to v0.3.1 ([#1966](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1966)) ([374d227](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/374d227602378a5083d10a8e13dec7c30bc4fe9b))

## [0.46.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.46.0...v0.46.1) (2026-10-07)

### Dependencies

* **deps:** update dependency execa to ^10.1.0 ([c1ad486](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/c1ad486a8bf0f60eb3730101efd4d61ce148d543))

## [0.46.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.45.0...v0.46.0) (2026-10-05)

### Features

* group native-only settings under a Native Runtime section ([6945a09](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/6945a09ba09e42bb259346d1964f06b626335d4f))

## [0.45.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.44.0...v0.45.0) (2026-10-05)

### Features

* localize the extension UI into Brazilian Portuguese ([9e38db7](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/9e38db7a86976ce03018de285670844fbdce4f4e))
* localize the extension UI into French ([166d56d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/166d56d98895f6660d951d94439bf9689aea1e0d))
* localize the extension UI into German ([853c255](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/853c25566f5a08df407ec2ca1a9c62819aa7f04a))
* localize the extension UI into Japanese ([c542f03](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/c542f032bbbd4656cc937d17f951c0def64af671))
* localize the extension UI into Korean ([6e75d3a](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/6e75d3abcd41bf2b90669ac47bcaf818905efc99))
* localize the extension UI into Spanish ([3380fb2](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/3380fb2bda5c74926d9ba10b000db95126a89197))
* localize the extension UI into Traditional Chinese ([cd65406](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/cd65406a27f0b5ebcdf6e3579e93f6ee2a6f1498))

## [0.44.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.43.1...v0.44.0) (2026-10-04)

### Features

* localize the extension UI into Simplified Chinese ([#1990](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1990)) ([38a6e14](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/38a6e14a093c254f6e0d7bac66ea4d07480d9c6d))

## [0.43.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.43.0...v0.43.1) (2026-10-04)

### Dependencies

* **deps:** update dependency remeda to ^2.51.0 ([#1991](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1991)) ([3d4c1d7](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/3d4c1d72ddd804aafc9e75089cc8846f21df4c9a))

## [0.43.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.42.0...v0.43.0) (2026-10-03)

### Features

* add a status bar item with a shellcheck menu ([#1973](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1973)) ([9c4d17d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/9c4d17dcc4ac590f1f2b75301c7414a13134bf09)), closes [#1559](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1559)
* add shellcheck.maxConcurrentRuns to cap concurrent native runs ([#1980](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1980)) ([b0ee704](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/b0ee704786420c88b9c7cd28c391554195427eca)), closes [#1978](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1978)
* add shellcheck.runTimeout to stop hung native runs ([2ceecfa](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2ceecfab47f09e9d6ebb210f8417bb71956985c3))
* add support to vscode web ([#1967](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1967)) ([64dda51](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/64dda5199ca2eb94fbfdf916203cf54c0eaf1349)), closes [vscode-shellcheck/shellcheck-wasm#23](https://github.com/vscode-shellcheck/shellcheck-wasm/issues/23)
* announce new features with a what's-new walkthrough ([#1974](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1974)) ([376c049](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/376c0499e176eb6e4ceae2bb670963c46ff08b1d)), closes [#1977](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1977)
* lint open documents again when .shellcheckrc changes ([#1977](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1977)) ([b370c21](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/b370c21cf2aa5780d188f05f12224a10573cc7e5)), closes [#608](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/608)
* pick the runtime and lint trigger from their own status menu lists ([#1984](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1984)) ([47651a3](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/47651a3c6be8daf52f893b1a99c8c7b799b8a4d2)), closes [#1973](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1973)

### Bug Fixes

* don't apply quick fixes to lines that moved since the lint ([#1979](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1979)) ([671813d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/671813d2c54afe4422474e0413d5a67264cccffc)), closes [#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)
* log shellcheck errors that used to look like a clean file ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([4fdac22](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/4fdac22f0d164aff8e989797382c30cb1fba82c1))
* probe the shellcheck version once when many documents open ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([6fab1a0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/6fab1a0a3cb56abfe808a0c6712e0cc23e7d70ae))
* skip the pending lint of a document closed during the delay ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([e74b3e0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e74b3e0fa6bbb3a4d81e86fdcc03bf4473d35218))
* stop repeating the shellcheck update prompt on settings changes ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([a8d5355](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/a8d5355e05ec3ef57263dfbd01f69c0a57a8e605))
* **wasm:** don't count module loading against the lint timeout ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([a658417](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/a658417d751307c8d6ccee6715d95d29272c5e89))

### Performance Improvements

* build fix all from cached results instead of per-finding queries ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([278c8cf](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/278c8cf34f6e9a07d571f29a7a21f5cdbf7505b0))
* don't activate just because the workspace has a .shellcheckrc ([#1981](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1981)) ([7132e9d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/7132e9d275afd22bfea9669d9b85bea7bf20fc34))

### Dependencies

* **deps:** update dependency @vscode-shellcheck/shellcheck-wasm to v0.3.0 ([#1982](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1982)) ([bde246a](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/bde246a7a5ef1ab1f73913541937fd86a69cf375))

## [0.42.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.41.1...v0.42.0) (2026-09-29)

### Features

* add optional formatted ShellCheck diagnostic hovers ([#1950](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1950)) ([7761379](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/77613797c84e760fd672620f2b49ded35895dcae)), closes [#1052](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1052)

## [0.41.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.41.0...v0.41.1) (2026-09-29)

### Bug Fixes

* ignore github pull request virtual documents by default ([#1963](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1963)) ([20bf3cc](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/20bf3cc9771349145447266ec7332524e475bd11)), closes [#1876](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1876)

## [0.41.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.40.1...v0.41.0) (2026-09-29)

### Features

* experimental wasm variant of shellcheck ([#1954](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1954)) ([da735c6](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/da735c60488a16de831651c32e1c312b568cf6e5)), closes [#1952](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1952) [#1952](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1952) [#478](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/478) [vscode-shellcheck/shellcheck-wasm#21](https://github.com/vscode-shellcheck/shellcheck-wasm/issues/21) [#1952](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1952) [vscode-shellcheck/shellcheck-wasm#21](https://github.com/vscode-shellcheck/shellcheck-wasm/issues/21)

## [0.40.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.40.0...v0.40.1) (2026-09-17)

### Bug Fixes

* **ci:** retry Marketplace security roles timeout ([#1945](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1945)) ([8ad8d29](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/8ad8d2928124bc04f7a3f2ae8bf37d211e2da3dc)), closes [#1926](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1926)

### Dependencies

* **deps:** update dependency remeda to ^2.50.0 ([#1931](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1931)) ([84b967d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/84b967d777d8ad611876abf8e133994fdca82687))

## [0.40.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.39.5...v0.40.0) (2026-09-07)

### Features

* add `${userHome}` path variable ([#1917](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1917)) ([a338d41](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/a338d4107140c6824e5cd1108f411e0ed17644d4))

### Bug Fixes

* warn for outdated `shellcheck` binary ([#1919](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1919)) ([1234638](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1234638bd50fdb0193b49cb2322cf3c5aab34c96))

### Dependencies

* **deps:** update dependency execa to v10 ([#1881](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1881)) ([93458f4](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/93458f4a85da08a4cc809de06b7c623405e81f41))
* **deps:** update dependency minimatch to ^10.2.6 ([#1891](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1891)) ([1285b29](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1285b2972f73e834afc7d45cc880225a7eb60ffa))
* **deps:** update dependency remeda to ^2.47.0 ([#1840](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1840)) ([d888289](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/d888289bb1d995b124c7caedccd2b1fcc1636a8b))
* **deps:** update dependency semver to ^7.8.5 ([#1844](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1844)) ([54c586d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/54c586da9b2d67a1976f3e8f053568488c400505))

## [0.39.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.39.4...v0.39.5) (2026-05-09)

### Dependencies

* **deps:** update dependency semver to ^7.8.0 ([#1835](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1835)) ([d09be35](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/d09be35fac2d7ffa74ea12d06496e35f80a642d0))

## [0.39.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.39.3...v0.39.4) (2026-05-06)

### Dependencies

* **deps:** update dependency remeda to ^2.34.0 ([#1828](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1828)) ([1f80ea0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1f80ea0674c89f8cc3e33bc30f7049aaaa3d6c6d))

## [0.39.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.39.2...v0.39.3) (2026-04-02)

### Dependencies

* **deps:** update dependency minimatch to ^10.2.5 ([#1806](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1806)) ([3604776](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/360477674084ae4bf00280ed96df2d052099d303))
* **deps:** update dependency remeda to ^2.33.7 ([#1807](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1807)) ([66d2559](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/66d25597e07371065e2e12a6bdff9c199c5c6f74))

## [0.39.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.39.1...v0.39.2) (2026-03-07)

### Dependencies

* **deps:** lock file maintenance ([#1784](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1784)) ([2340d4d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2340d4d6ca6b735e632664da333d0d73bcbefdae))

## [0.39.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.39.0...v0.39.1) (2026-03-02)

### Bug Fixes

* improve reliability of fix all ([#1776](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1776)) ([0936f03](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/0936f03fdc23ab605ec9fc44f8bfe0232e7d1174))

## [0.39.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.9...v0.39.0) (2026-03-01)

### Features

* migrate to esm ([#1614](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1614)) ([f6fbe9d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/f6fbe9d9cf35e5aeb85c7dc2ab6f9bcb993329c8))

## [0.38.9](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.8...v0.38.9) (2026-02-25)

### Dependencies

* **deps:** bump minimatch ([#1760](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1760)) ([c52f760](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/c52f760083ccb38832363b59f236a039c9e202f3))

## [0.38.8](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.7...v0.38.8) (2026-02-20)

### Dependencies

* **deps:** bump tar and npm ([#1755](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1755)) ([415ac10](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/415ac10e68ab0d4fee4522940f495daae37e07d9))

## [0.38.7](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.6...v0.38.7) (2026-02-14)

### Dependencies

* **deps:** update dependencies ([#1753](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1753)) ([7ced1cc](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/7ced1cccb963d0a11c59a9f1da804efb1d78c810))

## [0.38.6](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.5...v0.38.6) (2026-01-11)

### Dependencies

* **deps:** bump tar and npm ([#1732](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1732)) ([b7bec06](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/b7bec069bb3cacc285de579007df99b2ef7b9302))
* **deps:** refresh lockfile ([2c30d4c](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2c30d4c9ce3324e73952aab8eafa3f915bf40475))

## [0.38.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.4...v0.38.5) (2025-11-18)

### Dependencies

* **deps:** bump glob and semantic-release ([#1712](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1712)) ([2765d5a](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2765d5a4b9b66c76d324de451ea0c45d28033c17))

## [0.38.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.3...v0.38.4) (2025-11-17)

### Dependencies

* **deps:** bump js-yaml from 4.1.0 to 4.1.1 ([#1706](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1706)) ([5c2609d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/5c2609ded4abb9015b2742ab44914e7a793cdb76))

## [0.38.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.2...v0.38.3) (2025-08-08)

### Dependencies

* **deps:** refresh deps ([1ced964](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1ced9645f5b0738a3440459a1f2a2089db3425ac))

## [0.38.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.1...v0.38.2) (2025-08-04)

### Dependencies

* **deps:** update bundled shellcheck to 0.11.0 ([#1666](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1666)) ([2721ccf](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2721ccf45d0883322df880d210edae7065528fe5))

## [0.38.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.38.0...v0.38.1) (2025-07-14)

### Dependencies

* **deps:** download binaries directly from shellcheck releases ([#1653](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1653)) ([1ddf951](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1ddf9519f15f52084cf6e85e6a55962a69622888))

## [0.38.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.7...v0.38.0) (2025-07-09)

### Features

* add support for Bats ([#1648](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1648)) ([66f74ac](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/66f74ac5d738acab8b1a497c9c28e2f042ba4924))

### Bug Fixes

* should warn if ShellCheck integration in Bash IDE is enabled ([#1649](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1649)) ([cc7c097](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/cc7c097337bfc03751c417c1c7d6774eeec78c66))

## [0.37.7](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.6...v0.37.7) (2025-02-10)

### Bug Fixes

* decrease the minimum shellcheck version to 0.7.0 ([#1575](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1575)) ([f6455a8](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/f6455a8031cc4953c951a6c0d06c98a5ce38f6cf)), closes [#1574](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1574)

### Dependencies

* **deps:** bump semver from 7.6.3 to 7.7.1 ([#1571](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1571)) ([1296274](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/129627436879ecf5fb37a5b48eb013f22185812d)), closes [#764](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/764) [#764](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/764) [#753](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/753) [#753](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/753) [#755](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/755) [#755](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/755) [#754](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/754) [#754](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/754) [#756](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/756) [#756](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/756) [#749](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/749) [#749](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/749) [#741](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/741) [#747](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/747) [#747](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/747) [#744](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/744) [#764](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/764) [#764](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/764) [#753](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/753) [#753](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/753) [#755](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/755) [#755](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/755) [#754](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/754) [#754](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/754) [#756](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/756) [#756](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/756) [#749](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/749) [#749](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/749) [#741](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/741) [#747](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/747) [#747](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/747) [#744](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/744) [#765](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/765) [#764](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/764) [#750](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/750) [#755](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/755) [#747](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/747) [#754](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/754) [#753](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/753) [#756](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/756) [#749](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/749)

## [0.37.6](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.5...v0.37.6) (2025-01-12)

### Dependencies

* **deps:** bundle license from shellcheck binary as is ([#1561](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1561)) ([de4f16e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/de4f16e1462e6a1f19ce45834a928048ae903b22))

## [0.37.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.4...v0.37.5) (2025-01-12)

### Bug Fixes

* not linking comments without SC prefix ([#1560](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1560)) ([1c56d28](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1c56d28973dcc1e00cde8f58b4c853ce21f3f873))

## [0.37.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.3...v0.37.4) (2025-01-01)

### Code Refactoring

* switch to esbuild ([#1550](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1550)) ([62192a4](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/62192a430b02782bbfac190a012e735ce7a584f9))

## [0.37.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.2...v0.37.3) (2024-12-30)

### Code Refactoring

* check shellcheck version asynchronously ([#1552](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1552)) ([50052dd](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/50052dd55635b16bed14209cb9b8a9b7b3b636b6))

## [0.37.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.1...v0.37.2) (2024-12-30)

### Bug Fixes

* handle uncaught error, add alpine-arm64, update deps ([#1544](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1544)) ([15133e5](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/15133e56be776361401d07c775a9ed373551c968))

## [0.37.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.37.0...v0.37.1) (2024-04-11)


### Bug Fixes

* mark Virtual Workspaces capability as unsupported ([#1408](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1408)) ([1a30a21](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1a30a218dcaff9e4dbff0b6c28d82ce2490356d7))

## [0.37.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.36.0...v0.37.0) (2024-03-08)


### Features

* remove snippets for disabling warnings in favor of quick fix ([#1407](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1407)) ([e0b8d78](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e0b8d78fa17d44d1359b680e6c6c6f7259eb0eca))

## [0.36.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.35.0...v0.36.0) (2024-03-08)


### Features

* drop support for Windows 32 bits ([#1405](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1405)) ([464e08c](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/464e08c7f2d346a122a61bcec6e04717d4ac1cae))


### Dependencies

* **deps:** update shellcheck from 0.9.0 to 0.10.0 ([#1404](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1404)) ([4109917](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/4109917b25b98507504f68c751b8e1822d6f9cd5))

## [0.35.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.34.0...v0.35.0) (2023-11-28)


### Features

* add quick fix to disable check for line  ([#1305](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1305)) ([f9e900b](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/f9e900b2fe53ce2babad061cfc8b9e70f026699a))

## [0.34.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.33.1...v0.34.0) (2023-08-27)


### Features

* add snippets to disable each rule ([#1190](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1190)) ([0022323](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/0022323171ae519b5ab252727ec1f5f71f65cf6c))


### Bug Fixes

* mention that `.shellcheckrc` should preferred in settings ([#1201](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1201)) ([aa20a08](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/aa20a0827b6e17c796c79049365eb3168cde6359))

## [0.33.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.33.0...v0.33.1) (2023-08-08)


### Bug Fixes

* add csh and tcsh scripts to the default ignore patterns ([#1179](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1179)) ([0e207ae](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/0e207ae7407270af4311345176c460252e9a0e47))

## [0.33.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.6...v0.33.0) (2023-07-17)


### Features

* allow to disable version check on workspace ([#1159](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1159)) ([a7e9ea1](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/a7e9ea168f315789fadfb08e7881f201ca52f3ac))


### Dependencies

* **deps:** bump minimatch from 9.0.1 to 9.0.3 ([#1152](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1152)) ([309b4e8](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/309b4e8dcc18a5087e08a7653dc2c549ab932ed3))
* **deps:** bump semver from 7.5.1 to 7.5.4 ([#1153](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1153)) ([2ad0ed0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/2ad0ed00421f5c385a82719d940aee69a9d5f2cf))

## [0.32.6](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.5...v0.32.6) (2023-06-06)


### Dependencies

* **deps:** bump semver from 7.5.0 to 7.5.1 ([#1083](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1083)) ([57b7a20](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/57b7a20d016d66c94427bbd4066bb4e06d066080))

## [0.32.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.4...v0.32.5) (2023-04-25)


### Bug Fixes

* add fish scripts to the default ignore patterns ([#1059](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1059)) ([d53b33f](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/d53b33f8ac2cb78092fe9cbc9ef1c9b246f87f14))

## [0.32.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.3...v0.32.4) (2023-04-18)


### Bug Fixes

* cannot read properties of null ([5ef360d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/5ef360d076ec92d3301a9857876d7f3a67949178))

## [0.32.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.2...v0.32.3) (2023-04-18)


### Dependencies

* **deps:** bump minimatch from 5.1.6 to 9.0.0 ([88ae963](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/88ae963eafde3e43e8fd00173b7c72bb7cfd5d26))
* **deps:** bump semver from 7.4.0 to 7.5.0 ([#1040](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1040)) ([273421f](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/273421f74d5c7804b3baf040222f0b0285d7e3de))

## [0.32.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.1...v0.32.2) (2023-04-17)


### Bug Fixes

* fix all applying edits not owned by shellcheck ([#1044](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1044)) ([8822110](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/88221105b121ad5931cf7f2a1b7ddb2d7f9469e9)), closes [#914](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/914)

## [0.32.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.32.0...v0.32.1) (2023-04-15)


### Bug Fixes

* align shellcheck version check with bundled binary ([#1037](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1037)) ([8d23125](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/8d23125dae7c96dc2bc7a0ec1de67c4f68eb9aba)), closes [#1036](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1036)


### Dependencies

* **deps:** bump semver from 7.3.8 to 7.4.0 ([#1032](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1032)) ([61d2515](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/61d251592880010a928927a8c8cee36933c27014))
* **deps:** bump xml2js and @vscode/vsce ([#1034](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1034)) ([fd6f015](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/fd6f015a1475b77d005e11e889024776e30d224c))

## [0.32.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.31.1...v0.32.0) (2023-04-14)


### Features

* add shellcheck.collectDiagnostics command  ([#1035](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1035)) ([21f0d5e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/21f0d5e2c81e19b27442a71e97510ae218ee74e4)), closes [#908](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/908)

## [0.31.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.31.0...v0.31.1) (2023-03-30)


### Bug Fixes

* snippets folder not found ([#1017](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1017)) ([7df268e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/7df268e7dc65bb9d82902f9c19ab89f05dc662a8)), closes [#1016](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1016)

## [0.31.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.30.0...v0.31.0) (2023-03-27)


### Features

* prettify existing snippets and add new ones ([#1008](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1008)) ([edaf065](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/edaf065701c278f96a2d029786021e06f17e7651))

## [0.30.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.29.4...v0.30.0) (2023-03-26)


### Features

* add snippets for directives ([#1002](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/1002)) ([421e658](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/421e65816dfe134e19cbf3e7b4660ea4388b8518))

## [0.29.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.29.3...v0.29.4) (2023-02-12)


### Dependencies

* **deps:** remove incorrect binary for Windows x86 ([e0ffbe0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e0ffbe0f9020c301449f12aaea5d668f73182cb4))

## [0.29.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.29.2...v0.29.3) (2023-01-05)


### Dependencies

* **deps:** bump minimatch from 5.1.1 to 5.1.2 ([#871](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/871)) ([28d7646](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/28d764686c33f9da7302e2838804cde551091bce))

## [0.29.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.29.1...v0.29.2) (2022-12-13)


### Dependencies

* **deps:** upgrade bundled shellcheck from 0.8.0 to 0.9.0 ([#865](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/865)) ([c66f677](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/c66f6779960d00ca93132320c316d20769435d45))

## [0.29.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.29.0...v0.29.1) (2022-12-06)


### Dependencies

* **deps:** fix windows arm vsix without binary ([3b56c78](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/3b56c786f3cac71818179da44db30901f1d81263))

## [0.29.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.28.2...v0.29.0) (2022-12-06)


### Features

* publish universal `vsix` without binaries ([#852](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/852)) ([212550f](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/212550f77fe57235e7d7d289edea92772fa45f9e))


### Dependencies

* **deps:** bump decode-uri-component from 0.2.0 to 0.2.2 ([#844](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/844)) ([231d034](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/231d03497c3d6746682c3119da68f99f4999d637))
* **deps:** bump minimatch from 5.1.0 to 5.1.1 ([#839](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/839)) ([922d10d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/922d10d582a923fee110c990e0d500975c4bbdc6))

## [0.28.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.28.1...v0.28.2) (2022-11-17)


### Dependencies

* **deps:** use x86 binary on windows for arm ([#825](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/825)) ([de6d2e4](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/de6d2e4e8f77959de387ee449c0431804fccfa59)), closes [#824](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/824)

## [0.28.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.28.0...v0.28.1) (2022-11-17)


### Bug Fixes

* windows x86 (32 bits) vsix does not contain the binary ([#823](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/823)) ([387641d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/387641d1def026f34983dda1ce916ab461cc6692)), closes [#805](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/805)

## [0.28.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.27.0...v0.28.0) (2022-11-17)


### Features

* publish platform-specific vsix ([#805](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/805)) ([419d7a0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/419d7a018367accd843535679f9c0b4fa2d70d9e))

## [0.26.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.26.2...v0.26.3) (2022-11-03)


### Bug Fixes

* detect shellcheck versions with `v` as prefix ([#806](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/806)) ([ebcece8](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/ebcece82af0e0c98b9768a34bf70778c145ee015)), closes [#804](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/804)

## [0.26.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.26.1...v0.26.2) (2022-10-26)


### Bug Fixes

* ignore patterns added in settings ui not being ignored ([#792](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/792)) ([53022f6](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/53022f6db2198e21fc2f8d11e1ed10d703e0a10f)), closes [#790](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/790)

## [0.26.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.26.0...v0.26.1) (2022-10-22)


### Bug Fixes

* missing resource files ([#785](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/785)) ([3423e3e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/3423e3e698c23fa7e7aa3b567382c8be09af3044)), closes [#784](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/784)

## [0.26.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.25.1...v0.26.0) (2022-10-21)


### Features

* colorize output ([#781](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/781)) ([84beebe](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/84beebe5b442fbcd6ac8c9d5840d1a7ad045bf8a)), closes [microsoft/vscode-react-native#1385](https://github.com/microsoft/vscode-react-native/issues/1385)

## [0.25.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.25.0...v0.25.1) (2022-10-21)


### Bug Fixes

* ensure cwd exists before spawn shellcheck ([#780](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/780)) ([79febb8](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/79febb8464fbfe924deffdaa645ee18c380e64c3)), closes [#767](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/767)

## [0.25.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.24.0...v0.25.0) (2022-10-20)


### Features

* validate user input for `shellcheck.exclude` ([#776](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/776)) ([561cf12](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/561cf12d21714eb6d976415ad62c225d115c1fd0)), closes [#739](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/739)

## [0.24.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.23.1...v0.24.0) (2022-10-20)


### Features

* add log level & fix potential missing error during spawn ([#774](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/774)) ([669aae0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/669aae0a69877aa703415061f3edfd4a03b6f3ed))

## [0.23.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.23.0...v0.23.1) (2022-10-07)


### Dependencies

* **deps:** bump semver from 7.3.7 to 7.3.8 ([#759](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/759)) ([633d2de](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/633d2decb628c9010a980e8718a9c95a0aa034c9))

## [0.23.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.22.0...v0.23.0) (2022-09-19)


### Features

* improve some configuration descriptions ([#741](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/741)) ([7fdb12f](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/7fdb12f925dbf2a4fc2b95b80fffef1fb353bb50))

## [0.22.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.21.4...v0.22.0) (2022-09-02)


### Features

* add prebuilt Shellcheck binary for Apple M1 (from Homebrew) ([#725](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/725)) ([bd0069d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/bd0069d117eb23300c0370d268a7dd6d254880fc))

## [0.21.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.21.3...v0.21.4) (2022-08-31)


### Bug Fixes

* use named diagnostic collection ([#721](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/721)) ([562186d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/562186dbd3b1b4b879102bea9fc68ed109ad5ee9)), closes [#666](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/666)

## [0.21.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.21.2...v0.21.3) (2022-08-29)


### Dependencies

* **deps:** refresh dependencies tree ([301e662](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/301e6627398f04c0f877500bdc1fa13c0170aad9))

## [0.21.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.21.1...v0.21.2) (2022-08-27)


### Bug Fixes

* honor folder-level and lang-specific settings ([#697](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/697)) ([687b72e](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/687b72ede70665a4e89c6cbaf85da30bf08764f9))

## [0.21.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.21.0...v0.21.1) (2022-08-23)


### Code Refactoring

* make mutually exclusive fields a union ([#705](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/705)) ([9f3b88b](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/9f3b88b71f1eb56ff9992110bd8de5fbd9811ac5))

## [0.21.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.20.0...v0.21.0) (2022-08-23)


### Features

* allow linting for domain-specific shell languages ([#696](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/696)) ([83636d2](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/83636d28f7ea5a0a73cae2a6e81b82880e680c5f))


### Bug Fixes

* prevent endless feedback loops ([#698](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/698)) ([e8ada0c](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e8ada0c77dc0df32d05e3c73679e4e81271827e2))

## [0.20.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.6...v0.20.0) (2022-08-14)


### Features

* provide inline links to wiki on hover ([#686](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/686)) ([1293da9](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/1293da9318e9272ff03631c9d0c768f6ce364daf))

## [0.19.6](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.5...v0.19.6) (2022-07-20)


### Dependencies

* **deps:** bump terser from 5.10.0 to 5.14.2 ([#664](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/664)) ([dc4ac57](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/dc4ac57219dc9cfc13a0ecb7b701b750970c56c2))

## [0.19.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.4...v0.19.5) (2022-06-10)


### Code Refactoring

* remove unnecessary files from extension ([aa487a8](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/aa487a896929f3fd8cb74fdbcb963d3892a8d72e))
* support sponsorship ([19e1591](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/19e1591b53dc16e8eae8a847db90dfe39dff138e))

## [0.19.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.3...v0.19.4) (2022-06-04)


### Dependencies

* **deps:** bump npm from 8.4.1 to 8.12.1 ([#606](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/606)) ([16d94b1](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/16d94b1f52bccd8c46f54d9cc98b27571502279e))
* **deps:** bump semver-regex from 3.1.3 to 3.1.4 ([#610](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/610)) ([25ec436](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/25ec4366a716a7620a91ba6c5bad8fa068da36d5))

### [0.19.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.2...v0.19.3) (2022-05-16)


### Dependencies

* **deps:** bump minimatch from 5.0.1 to 5.1.0 ([#583](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/583)) ([984ab34](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/984ab34be14d80f847205901f73ad16186a51cb1))

### [0.19.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.1...v0.19.2) (2022-04-13)


### Dependencies

* **deps:** bump semver from 7.3.6 to 7.3.7 ([#556](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/556)) ([e6e29e2](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e6e29e2a5679c3ee8c221a2b5a08048269852e4b))

### [0.19.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.19.0...v0.19.1) (2022-04-06)


### Dependencies

* **deps:** bump semver from 7.3.5 to 7.3.6 ([#547](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/547)) ([bb522e1](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/bb522e1becc1a0ec99c46d09fe539534dc268f63))

## [0.19.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.10...v0.19.0) (2022-03-31)


### Features

* allow shellcheck directives to be ctrl-clicked ([#539](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/539)) ([9503e44](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/9503e44173d38d9c1e254d88ec3d2bcef41bdb69)), closes [#299](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/299) [#535](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/535)


### Bug Fixes

* linkify RE only works for first line ([#540](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/540)) ([b575bfe](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/b575bfe86a069c77ccddcb2d99cd49db35df1775))
* not working together with the SSH FS extension ([#538](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/538)) ([fc76402](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/fc76402b7959cd422d4d8e0828af3df1fe954c20)), closes [#536](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/536)

### [0.18.10](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.9...v0.18.10) (2022-03-25)


### Dependencies

* **deps:** bump minimist from 1.2.5 to 1.2.6 ([#526](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/526)) ([dc6d6e0](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/dc6d6e0366f5c986135c84107ae12290cf432714))

### [0.18.9](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.8...v0.18.9) (2022-02-24)


### Dependencies

* **deps:** bump minimatch from 5.0.0 to 5.0.1 ([#500](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/500)) ([a90fc68](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/a90fc6845582fc1a1b088e04a7b304e260298ec5))

### [0.18.8](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.7...v0.18.8) (2022-02-15)


### Dependencies

* **deps:** bump minimatch from 4.1.1 to 5.0.0 ([#491](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/491)) ([111198a](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/111198af095463d7878448dceb4a9dbe8c412af9))

### [0.18.7](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.6...v0.18.7) (2022-02-14)


### Dependencies

* **deps:** bump minimatch from 3.0.5 to 4.1.1 ([#487](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/487)) ([0646511](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/0646511a3cde9cc88493b3e82015f51a19bff79c))

### [0.18.6](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.5...v0.18.6) (2022-02-07)


### Dependencies

* **deps:** bump minimatch from 3.0.4 to 3.0.5 ([#481](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/481)) ([b428474](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/b4284745ab21662d1b4f29b0bbcf7ec9201f32bd))

### [0.18.5](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.4...v0.18.5) (2022-02-04)


### Dependencies

* **deps:** refresh dependencies ([e308dd9](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e308dd928b32635ab62a99ec4803dc20c93f3d60))

### [0.18.4](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.3...v0.18.4) (2022-01-18)


### Dependencies

* **deps:** update build dependencies ([#449](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/449)) ([5a75236](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/5a75236db24ce4193e225b9109e9f758eb9ad169))

### [0.18.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.2...v0.18.3) (2021-12-19)


### Bug Fixes

* only fix one issue when multiples are found ([bd4222d](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/bd4222dfd7e51cf2147196709409f7f93f5845c4)), closes [#367](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/367)

### [0.18.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.1...v0.18.2) (2021-11-07)


### Dependencies

* **deps:** upgrade shellcheck to v0.8.0 ([931b3eb](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/931b3eb8136a61efcfee58f885d5b992f441cb0d)), closes [/github.com/koalaman/shellcheck/blob/master/CHANGELOG.md#v080---2021-11-06](https://github.com/vscode-shellcheck//github.com/koalaman/shellcheck/blob/master/CHANGELOG.md/issues/v080---2021-11-06)

### [0.18.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.18.0...v0.18.1) (2021-10-20)


### Reverts

* Revert "feat: use workspace folder as working directory by default" ([a3e25e6](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/a3e25e615fb3b42b29d28ab4a5c43257e83b5480))

## [0.18.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.17.0...v0.18.0) (2021-10-20)


### Features

* add syntax highlight to `.shellcheckrc` ([29e11ef](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/29e11ef16dc7b3d8bb7fbc85ba154dbc56793724)), closes [#350](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/350)
* allow `executablePath` to be set in trusted workspaces ([36c2802](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/36c280213d8db93f2c5ab8a7f0ab85ac94ffeb17))
* use workspace folder as working directory by default ([eb05cb8](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/eb05cb870312cc612f04dbb3e8d819da8b940cc2))


### Dependencies

* **deps:** bumps minimum vscode version from 1.38 to 1.57 ([c349204](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/c3492046750bffcdb60ad4e7319cae6b71c0c94e))
* **deps:** update `glob` ([129eaaf](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/129eaaf4cebb9cc25844ed496186ec22fdc09105))

## [0.17.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.16.2...v0.17.0) (2021-10-11)


### Features

* allow `${workspaceFolder}` in `shellcheck.customArgs` ([#356](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/356)) ([1358710](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/135871057ebfe42aebc74e8775bba651f4f0e10a))

### [0.16.2](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.16.1...v0.16.2) (2021-09-09)


### Code Refactoring

* simplify codebase to upgrade webpack ([#308](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/308)) ([8454c64](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/8454c64213ea65831392586e7527d470fe64fa6d))

### [0.16.1](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.16.0...v0.16.1) (2021-09-09)


### Dependencies

* **deps:** remove `bl` dependency and upgrade others ([#309](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/309)) ([8c53a49](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/8c53a49ddd5af40c792bccd334368ea8032cdbfe))

## [0.16.0](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.15.3...v0.16.0) (2021-09-05)


### Features

* ignore Xonsh scripts ([#300](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/300)) ([e61391f](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/e61391f1098d5c310783b4923a75729e163c5397))

### [0.15.3](https://github.com/vscode-shellcheck/vscode-shellcheck/compare/v0.15.2...v0.15.3) (2021-09-03)


### Dependencies

* **deps:** bump tar from 6.1.3 to 6.1.11 ([#297](https://github.com/vscode-shellcheck/vscode-shellcheck/issues/297)) ([3d083ed](https://github.com/vscode-shellcheck/vscode-shellcheck/commit/3d083ed79acc9e0a80a53f711736268bc86eaeeb))

### [0.15.2](https://github.com/timonwong/vscode-shellcheck/compare/v0.15.1...v0.15.2) (2021-08-03)


### Bug Fixes

* loading bundled binary on Windows `ia32` arch ([#283](https://github.com/timonwong/vscode-shellcheck/issues/283)) ([8ddea18](https://github.com/timonwong/vscode-shellcheck/commit/8ddea18908fc5e691f45003eac822dca78a21fc1))

### [0.15.1](https://github.com/timonwong/vscode-shellcheck/compare/v0.15.0...v0.15.1) (2021-08-02)


### Dependencies

* **deps:** upgrade dependencies ([#279](https://github.com/timonwong/vscode-shellcheck/issues/279)) ([539efdc](https://github.com/timonwong/vscode-shellcheck/commit/539efdc51ffa6ab8206ed3595d350fe32d474652))

## [0.15.0](https://github.com/timonwong/vscode-shellcheck/compare/v0.14.4...v0.15.0) (2021-08-02)


### Features

* fix all issues on demand or on save ([#278](https://github.com/timonwong/vscode-shellcheck/issues/278)) ([bea1bda](https://github.com/timonwong/vscode-shellcheck/commit/bea1bdacc29afdf5697a437b5f40e2799bdf12f5)), closes [#273](https://github.com/timonwong/vscode-shellcheck/issues/273)

### [0.14.4](https://github.com/timonwong/vscode-shellcheck/compare/v0.14.3...v0.14.4) (2021-06-25)


### Bug Fixes

* `executablePath` not being respected ([#257](https://github.com/timonwong/vscode-shellcheck/issues/257)) ([d3710b9](https://github.com/timonwong/vscode-shellcheck/commit/d3710b97315b62c1aee9022aab0a416f356f6af9))

### [0.14.3](https://github.com/timonwong/vscode-shellcheck/compare/v0.14.2...v0.14.3) (2021-06-13)


### Dependencies

* **deps:** upgrade dependencies ([#248](https://github.com/timonwong/vscode-shellcheck/issues/248)) ([cd70efc](https://github.com/timonwong/vscode-shellcheck/commit/cd70efccea17c00c778b56f4909cdedd09c13ac9))

### [0.14.2](https://github.com/timonwong/vscode-shellcheck/compare/v0.14.1...v0.14.2) (2021-06-12)


### Bug Fixes

* not loading shellcheck from PATH when the bundled is not available ([#246](https://github.com/timonwong/vscode-shellcheck/issues/246)) ([7a31f98](https://github.com/timonwong/vscode-shellcheck/commit/7a31f98b9394859f7f466bbd236c5a89da4db199)), closes [#244](https://github.com/timonwong/vscode-shellcheck/issues/244)


### Dependencies

* **deps:** upgrade dependencies ([#245](https://github.com/timonwong/vscode-shellcheck/issues/245)) ([1f189eb](https://github.com/timonwong/vscode-shellcheck/commit/1f189eb072fa69d2af01ad35ca902434bc1f3037))

### [0.14.1](https://github.com/timonwong/vscode-shellcheck/compare/v0.14.0...v0.14.1) (2021-04-19)


### Bug Fixes

* timeout on shellcheck -V ([#180](https://github.com/timonwong/vscode-shellcheck/issues/180)) ([da3b38b](https://github.com/timonwong/vscode-shellcheck/commit/da3b38b4571f4ae75c93af8d24388132ba670eef))


### Dependencies

* **deps:** upgrade shellcheck from 0.7.1 to 0.7.2 ([#194](https://github.com/timonwong/vscode-shellcheck/issues/194)) ([04f99e0](https://github.com/timonwong/vscode-shellcheck/commit/04f99e0d4f4bcb4315e21ff88f9dc56e442434ae))

## [0.14.0](https://github.com/timonwong/vscode-shellcheck/compare/v0.13.4...v0.14.0) (2021-03-15)


### Features

* Enable the "Quick Fix" feature by default ([#182](https://github.com/timonwong/vscode-shellcheck/issues/182)) ([eb64cc3](https://github.com/timonwong/vscode-shellcheck/commit/eb64cc389efd754a859e12d50bd347a0a43c3181)), closes [#161](https://github.com/timonwong/vscode-shellcheck/issues/161)

### [0.13.4](https://github.com/timonwong/vscode-shellcheck/compare/v0.13.3...v0.13.4) (2021-03-14)


### Bug Fixes

* shellcheck.executablePath to machine scope ([#181](https://github.com/timonwong/vscode-shellcheck/issues/181)) ([3d68e17](https://github.com/timonwong/vscode-shellcheck/commit/3d68e17bcbf879e3303da9de4b48228a393f3b5e))

### [0.13.3](https://github.com/timonwong/vscode-shellcheck/compare/v0.13.2...v0.13.3) (2021-03-10)


### Dependencies

* **deps:** bump elliptic from 6.5.3 to 6.5.4 ([#178](https://github.com/timonwong/vscode-shellcheck/issues/178)) ([f15a1e7](https://github.com/timonwong/vscode-shellcheck/commit/f15a1e71f1515db1a92e22fc806d1b5d1f163c73))

### [0.13.2](https://github.com/timonwong/vscode-shellcheck/compare/v0.13.1...v0.13.2) (2021-02-08)


### Bug Fixes

* shellcheck command failed ([2a88284](https://github.com/timonwong/vscode-shellcheck/commit/2a882845bc28874df984aa080eebf9c429b74618)), closes [#144](https://github.com/timonwong/vscode-shellcheck/issues/144)

### [0.13.1](https://github.com/timonwong/vscode-shellcheck/compare/v0.13.0...v0.13.1) (2021-02-04)


### Bug Fixes

* downgrade recommended shellcheck version from 0.7.1 to 0.7.0 ([#163](https://github.com/timonwong/vscode-shellcheck/issues/163)) ([83cf71e](https://github.com/timonwong/vscode-shellcheck/commit/83cf71e7441b01144d28a7edd732ddac033ab519))

## [0.13.0](https://github.com/timonwong/vscode-shellcheck/compare/v0.12.3...v0.13.0) (2021-02-04)


### Features

* remove `useWSL` option ([#121](https://github.com/timonwong/vscode-shellcheck/issues/121)) ([9967218](https://github.com/timonwong/vscode-shellcheck/commit/99672183b9916142e9fc55f7e586810de9cd174d))

### [0.12.3](https://github.com/timonwong/vscode-shellcheck/compare/v0.12.2...v0.12.3) (2020-12-28)


### Dependencies

* **deps:** bump semver from 5.7.1 to 7.3.4 ([#149](https://github.com/timonwong/vscode-shellcheck/issues/149)) ([c77bde2](https://github.com/timonwong/vscode-shellcheck/commit/c77bde2d65191de2833df3105b7c4ff4c780919f))

### [0.12.2](https://github.com/timonwong/vscode-shellcheck/compare/v0.12.1...v0.12.2) (2020-12-12)

### [0.12.1](https://github.com/timonwong/vscode-shellcheck/compare/v0.12.0...v0.12.1) (2020-10-16)

## [0.12.0](https://github.com/timonwong/vscode-shellcheck/compare/v0.11.0...v0.12.0) (2020-10-10)


### Features

* add shellcheck binaries for Linux ARM ([#142](https://github.com/timonwong/vscode-shellcheck/issues/142)) ([f6047b5](https://github.com/timonwong/vscode-shellcheck/commit/f6047b58613324715edf8c31725afbaf73070ea7))

## [0.11.0](https://github.com/timonwong/vscode-shellcheck/compare/v0.10.1...v0.11.0) (2020-10-02)


### Features

* Add support to vscode deprecated tag (1.38+) ([03bedc0](https://github.com/timonwong/vscode-shellcheck/commit/03bedc0e1eee99b70a2bc4d06d04dac902b6e04c))
