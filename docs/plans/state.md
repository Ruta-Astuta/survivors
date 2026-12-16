# Implementation Plan Execution Checkpoint (`state.md`)

- **Plan:** `docs/plans/2026-12-16-survivors-implementation-plan.md`
- **Branch / Worktree:** `feat/wave-0b-walking-skeleton` (`.worktrees/wave-0b-walking-skeleton`)
- **Completed Tasks:**
  - **Wave 0a (Task M Steps 1–3):** Phase 0 prototype live at `https://ruta-astuta.github.io/survivors/` with real UN WPP 2024 10-country curves + Colombia `1935–1949` Brass-logit backcast, multi-platform share intents, ES/PT/EN Support/Donate modal, and LLM feedback digest pipeline (`Step 4` human usability sessions remain open as parallel human track).
  - **Wave 0b — Task 0:** 3-crate Rust 2024 workspace (`survivors-core`, `survivors-data`, `survivors-web`), `rust-toolchain.toml` (`1.100.0` + `wasm32-unknown-unknown`), `deny.toml`, `clippy.toml`, `justfile`, `AGENTS.md`, `.github/workflows/{ci,deploy}.yml`, `crates/survivors-web/{Trunk.toml,index.html,_headers,_redirects,styles/tokens.css}`, `scripts/check_size.sh`.
  - **Wave 0b — Task 1 (Walking Skeleton):**
    - `crates/survivors-core`: `vintage`, `types`, `lexis`, `crowd`, `notables`, `route`, `i18n`, `monitor` (`#![forbid(unsafe_code)]`, zero `unwrap`/`expect`).
    - `crates/survivors-data`: real UN WPP 2024 CSV/gzip ingest, Colombia `1935–1949` Brass-logit backcast, `sources.lock.json` SHA-256 verification, HMD `<= 0.5 pp` golden checker, atomic JSON pack emitter (`crates/survivors-web/packs/CO.json`, 92 cohorts).
    - `crates/survivors-web`: thin `Leptos 0.7` CSR app fetching `/packs/CO.json` same-origin, Paper Light/Dark theme, ES/PT/EN auto-detection, Canvas2D crowd + WCAG 2.2 AA summary table, scrubbable SVG timeline (`Last data` dotted divider + `Today*` colored line + 3-segment coverage stripe), zero-PII `SessionMonitor`.
- **Next Task:** **Wave 1 (Parallel):**
  - `Task 2`: Real 10-country national pipeline (`WPP/HMD/LAMBdA/HLTDB/STMF`), `validation.json`, and real-seeded `survivors-data::twin`
  - `Task 2b`: Colombia Historical Highlights Pilot (`CO`, 6–7 days)
  - `Task 3`: Notables candidate queue + fail-closed `data/curation/notables_approved.csv`
  - `Task 4`: Complete `governance/EVENTS_EDITORIAL_POLICY.md`, 5 ADRs (`docs/adr/`), `THIRD_PARTY_NOTICES.md`, ES/PT classroom kit + `docs_hygiene.rs` CI test

## Latest Verification Proof
- `cargo fmt --all -- --check`: **PASS**
- `cargo clippy --workspace --all-targets --offline -- -D warnings`: **PASS** (0 warnings)
- `cargo test --workspace --offline`: **12 passed, 0 failed** (`9` in `survivors-core/tests/core_invariants.rs` incl. `proptest`, `3` in `survivors-data/tests/real_country_spike.rs`)
- `cargo build -p survivors-web --release --target wasm32-unknown-unknown --offline`: **PASS** (35.7s, full `lto = true`, `opt-level = "z"`, `panic = "abort"`)
- `./scripts/check_size.sh target/wasm32-unknown-unknown/release`: **PASS** — raw `1,431,117` bytes, Brotli **`264,329` bytes** (`<= 300,000` budget, pre-`wasm-opt`)

## Discovered Host / Repo Facts
- On this macOS host, Homebrew `rustup` shims live in `/opt/homebrew/opt/rustup/bin` (`rustc 1.100.0`, `wasm32-unknown-unknown` installed); `cargo-nextest` and `brotli` live in `/opt/homebrew/bin`; `trunk` and `cargo-deny` are installed in GitHub Actions CI (`ci.yml`) and not yet installed locally.
- Compiled `crates/survivors-web/packs/CO.json` (92 full single-year cohorts `1935–2026`) is `397 KB` raw and **`56,961` bytes Brotli**, empirically confirming Spec Rev 2.1 D10 (JSON-first over premature binary codec).
- Keeping `/packs/CO.json` fetched same-origin instead of `include_str!` reduced release `survivors-web.wasm.br` from `330,458` bytes to **`264,329` bytes** (clearing the `300 KB` budget with headroom even before `wasm-opt -Oz`).
