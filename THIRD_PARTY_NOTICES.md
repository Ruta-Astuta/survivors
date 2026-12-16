# Third-Party Notices

**Last updated:** 2026-12-16

This file summarizes third-party code, development tooling, design inspiration, and data used by Survivors. It supplements, and does not replace, the license texts shipped with third-party packages and the attribution matrix in `CREDITS.md` and `governance/DATA_ATTRIBUTION.md`.

## 1. Project Code License

Survivors code is dual-licensed under **MIT OR Apache-2.0** at your option. Copies of both licenses are in [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE). Workspace crates declare `license = "MIT OR Apache-2.0"` in `Cargo.toml`.

## 2. Rust Workspace Dependencies

Direct Rust dependencies are declared in the crate manifests (`crates/*/Cargo.toml`) and pinned in the committed `Cargo.lock`. License and dependency policy is enforced by `deny.toml` and `cargo deny check` (for example, only allow-listed licenses and no wildcard or unknown-registry dependencies). No crate outside `Cargo.lock` is claimed as a dependency. Consult `Cargo.lock` and the upstream packages for complete license texts.

## 3. Development-Only Node.js Packages (`e2e/`)

These packages are listed under `devDependencies` in `e2e/package.json`, pinned in `e2e/package-lock.json`, and used only for local/CI browser testing and offline asset generation. They are **not shipped** in the application: `prototype/` stays zero-dependency and the production app makes zero third-party requests.

| Package | Version | License | Role |
| :--- | :--- | :--- | :--- |
| `@playwright/test` | 1.66.0 | Apache-2.0 | Browser E2E test runner (depends on `playwright` 1.66.0 and `playwright-core` 1.66.0, Apache-2.0) |
| `@axe-core/playwright` | 4.14.1 | MPL-2.0 | Accessibility assertions (depends on `axe-core` 4.14.1, MPL-2.0) |
| `gifenc` | 1.0.3 | MIT | Offline GIF encoding for style-picker swatches and demo GIF |
| `pngjs` | 7.0.0 | MIT | Offline PNG generation for share-card images |

Versions and license fields are taken from `e2e/package-lock.json`. MPL-2.0 applies to the covered packages at the file level and does not relicense Survivors code. Playwright browser binaries are downloaded separately by the Playwright CLI under its own terms and are not committed to this repository.

## 4. Design & Pattern Inspirations (Not Bundled at Runtime)

The following projects informed visual or motion patterns, but no runtime code from them is bundled in `prototype/` or the Rust workspace:

* **Motion AI Kit** (`motion.dev`, MIT): documentation skills and MCP used during development to guide native animation decisions. The `motion` package is **not** bundled at runtime; patterns are reimplemented with CSS, WAAPI, and `requestAnimationFrame`.
* **Cult UI** (`nolly-studio/cult-ui`, MIT): Shadow Card and analytics-chart patterns adapted visually in plain CSS/SVG/JS. No React or Cult UI source code is copied and there is no runtime dependency.
* **Ola** (`franciscop/ola`, MIT): Ola-style interpolation between computed canvas endpoints is adopted as a concept; the library is not vendored and displayed figures are never interpolated.
* **anime.js** (`juliangarnier/anime`, MIT): evaluated for SVG line drawing and staggered entrances; equivalent effects are implemented natively with WAAPI and CSS, with anime.js **not** bundled.

Additional engineering and research credits appear in [CREDITS.md](CREDITS.md).

## 5. Data Sources & Research Attribution

Demographic and geographic data are **not** covered by the code license. Required attribution, license terms, and redistribution limits are documented in:

* [CREDITS.md](CREDITS.md) — data providers and methodology/visualization prior art.
* [governance/DATA_ATTRIBUTION.md](governance/DATA_ATTRIBUTION.md) — per-dataset license and redistribution matrix.

In summary: UN WPP 2024 (UN open data with attribution), HMD & STMF (**CC BY 4.0**), USMDB/CHMD/JMD, LAMBdA, HLTDB, IPUMS International (aggregate citation only; microdata never redistributed), `{censobr}`/IBGE, national statistics offices, Natural Earth v5+ (public domain), Wikidata (**CC0**) and Wikipedia (**CC BY-SA 4.0**). Historical event sources are used under the terms recorded in `sources.lock.json`; editorial news archives are link-only citations with zero article redistribution, and restricted datasets (ACLED, EM-DAT, GDELT) are never redistributed raw.
