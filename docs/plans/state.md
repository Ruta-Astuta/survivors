# Implementation Plan Execution Checkpoint (`state.md`)

- **Plan:** `docs/plans/2026-12-16-survivors-implementation-plan.md`
- **Branch / Worktree:** `feat/wave-0b-walking-skeleton` (`.worktrees/wave-0b-walking-skeleton`)
- **Completed Tasks:**
  - **Wave 0a (Task M Steps 1–3):** Phase 0 prototype live at `https://ruta-astuta.github.io/survivors/` (`Step 4` human usability sessions remain open as parallel human track).
  - **Wave 0b — Task 0:** 3-crate Rust 2024 workspace (`survivors-core`, `survivors-data`, `survivors-web`), `rust-toolchain.toml` (`1.100.0` + `wasm32-unknown-unknown`), `deny.toml`, `clippy.toml`, `justfile`, `AGENTS.md`, `.github/workflows/{ci,deploy}.yml` (job-level env credential gate), Cloudflare Pages `_headers` (`! Content-Security-Policy` & `! X-Frame-Options` detach on `/w/*`, `no-transform` on `/*`, short revalidated cache on unhashed `/packs/*`), valid `_redirects`, `Trunk.toml` + `scripts/externalize_trunk_bootstrap.py` (preserving strict `script-src 'self' 'wasm-unsafe-eval'` with zero `'unsafe-inline'`), and `scripts/check_size.sh`.
  - **Wave 0b — Task 1 (Walking Skeleton):**
    - `crates/survivors-core`: pure domain math, manifest-driven `DatasetVintage`, fail-closed non-finite checks on `compute_lexis_cohort` & `format_survival_display`, deterministic `CrowdFrame`, fail-closed `ApprovedNotablePeer` (structurally omitting cause of death), strict `parse_route` (`4`-digit years, `<= 64` char bounded slugs, `#fragment` stripping), ES/PT/EN formatting (`format_cohort_headline` + `format_scrub_readout`), and zero-PII `MonitorEvent`.
    - `crates/survivors-data`: real UN WPP 2024 CSV/gzip ingest (fail-closed on corrupt `qx` or fractional years/ages, manifest-driven `source_note`), Colombia `1935–1949` Brass-logit backcast, fail-closed `parse_sources_lock` (`https://`, 64-char hex `sha256`, `bytes > 0`, non-empty `sources`), HMD `<= 0.5 pp` checker (`check_hmd_cohort_accuracy`), atomic JSON pack emitter (`crates/survivors-web/packs/CO.json`, 92 cohorts). *Note: Task 1 exercises real UN WPP 2024 Colombia data as the walking skeleton; full 6-country real HMD `bltcoh_1x1` file ingestion runs in Task 2.*
    - `crates/survivors-web`: thin `Leptos 0.7` CSR app loading `/packs/CO.json` same-origin without cloning on ticks, permanently mounted slider/controls (zero focus/drag loss), `parse_route` wired on startup, headline pinned to `reference_year` + dedicated scrubbed-age readout above timeline, reactive `Signal<DatasetVintage>` timeline with CSP-safe SVG `<rect>` coverage stripe (zero inline `style`), Canvas2D crowd + WCAG 2.2 AA summary table & `:focus-visible`, and zero-PII `SessionMonitor`.
- **Next Task:** **Wave 1 (Parallel):**
  - `Task 2`: Real 10-country national pipeline (`WPP/HMD bltcoh_1x1/LAMBdA/HLTDB/STMF`), `validation.json`, and real-seeded `survivors-data::twin`
  - `Task 2b`: Colombia Historical Highlights Pilot (`CO`, 6–7 days)
  - `Task 3`: Notables candidate queue + fail-closed `data/curation/notables_approved.csv`
  - `Task 4`: Complete `governance/EVENTS_EDITORIAL_POLICY.md`, 5 ADRs (`docs/adr/`), `THIRD_PARTY_NOTICES.md`, ES/PT classroom kit + `docs_hygiene.rs` CI test

## Independent Code Review & Resolution
- Independent `Pro` code review (`code-reviewer`) flagged **4 Critical** and **6 Important** findings (slider DOM teardown, CSP vs Trunk inline bootstrapper / `_headers` `/w/*` detach / inline SVG stripe style, invalid `deploy.yml` job-level `secrets` expression, scrubbed-age headline mislabeled as `en 2026`, non-reactive `vintage` / hardcoded `"WPP 2024"`, unwired/loose `parse_route`, unhashed `immutable` pack & Netlify `Language=` `_redirects`, non-finite `headcount_range` bypass, loose `parse_sources_lock`, silent corrupt CSV row skip).
- **All 10 Critical + Important findings were fixed** with TDD regression tests (`core_invariants.rs`, `real_country_spike.rs`, `test_externalize_trunk_bootstrap.py`). Minor findings (#11–#14, including `Memo` path optimization and `:focus-visible` already addressed alongside the fixes) are logged for Wave 1/3 polish.

## Discovered Host / Repo Facts
- Homebrew `rustup` shims live in `/opt/homebrew/opt/rustup/bin` (`rustc 1.100.0`, `wasm32-unknown-unknown` installed); `cargo-nextest` and `brotli` live in `/opt/homebrew/bin`; `trunk` and `cargo-deny` run in GitHub Actions CI (`ci.yml`) and are not installed locally on this host.
- `crates/survivors-web/packs/CO.json` (92 cohorts `1935–2026`) is `397 KB` raw / **`56,961` bytes Brotli** (validating Spec D10 JSON-first).
