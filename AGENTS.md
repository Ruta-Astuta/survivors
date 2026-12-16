# Repository Guide (`AGENTS.md`)

## Workspace Architecture (3 Acyclic Crates, Rust Edition 2024)

* `crates/survivors-core` (`L0`): 100% pure demographic math, vintage metadata, display formatting, dot-crowd layout, notables filtering, i18n, and zero-PII monitoring allowlist. **Zero I/O, HTTP, DOM, `leptos`, or `web-sys`.**
* `crates/survivors-data` (`L1`): Native CLI & library for official source ingestion (`sources.lock.json` SHA-256 verification), HMD/intercensal validation (`validation.json`), real-seeded offline digital twin, fail-closed curation gates, and JSON pack compilation.
* `crates/survivors-web` (`L2`): Thin `Leptos` WASM CSR frontend (`Trunk`) rendering Paper Light UI, Canvas2D crowd + accessible text/table fallback, SVG timeline with coverage stripe, and zero-PII client telemetry.
* `prototype/`: Disposable Phase 0 static prototype (outside Cargo workspace; exempt from Rust CI).

## Non-Negotiable Invariants

1. `#![forbid(unsafe_code)]` across all crates; zero `unwrap()`, `expect()`, `todo!()`, `unimplemented!()` in library/app code.
2. **Manifest-Driven Dates:** Never hardcode `2023` or `2026` in library math or tests — derive all bounds from `DatasetVintage`.
3. **Zero Invented Numbers & Proportions First:** Every shown figure comes from verified pipeline computation (integers per `{n}`, zero decimals); headcounts render only when `BirthDataQuality::Reliable`.
4. **Fail-Closed Notables & Privacy:** `ApprovedNotablePeer` structurally omits cause of death; `MonitorEvent` structurally prevents birth years, names, or `#fragment` payloads from serializing; zero third-party network requests on page load.

## Standard Verification Commands

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo nextest run --workspace
cargo deny check
cd crates/survivors-web && trunk build --release && cd ../.. && ./scripts/check_size.sh
```

## Optional Local Parallel-Agent Appendix

Public contributors only need standard Git branches, PRs, and DCO `Signed-off-by` commits (`CONTRIBUTING.md`). Maintainers using local AI agents may optionally isolate concurrent tasks in `.worktrees/<branch>` (gitignored) and run independent review passes against the **Review Focus** section of `docs/plans/2026-12-16-survivors-implementation-plan.md`.
