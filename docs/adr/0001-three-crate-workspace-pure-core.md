# ADR 0001 — Three-Crate Workspace & Pure L0 Core

## Status

Accepted (2026-12-16)

## Context

Survivors ships a lean Rust/WASM web app with strict scientific and privacy invariants. Demographic math, provenance rules, display formatting, and zero-PII telemetry must be testable natively and in the browser without I/O, while ingestion and validation need native tooling. A single undifferentiated crate, or many small crates, would either blur purity boundaries or slow compilation and raise review overhead. The earlier spec's `prototype/` is disposable and must stay outside the Cargo workspace.

## Decision

Use a three-crate acyclic Rust 2024 workspace with a pure core:

* **`survivors-core` (`L0`) — pure:** demographic cohort math, `DatasetVintage`, display formatting, routes, `CrowdFrame`, notables filtering, i18n, and the zero-PII `MonitorEvent` allowlist. Zero I/O, HTTP, DOM, `leptos`, or `web-sys`.
* **`survivors-data` (`L1`) — native library & CLI:** source ingestion, validation, fail-closed curation gates, and JSON pack compilation. Native-only crates (`clap`, `ureq`, etc.) are allowed here.
* **`survivors-web` (`L2`) — thin Leptos WASM CSR frontend:** Canvas2D crowd + accessible table, SVG timeline, and client telemetry. Bans `tokio`, `reqwest`, `hyper`, and heavy formatting/compression crates.

All three crates carry `#![forbid(unsafe_code)]` and workspace lints denying `unwrap_used`, `expect_used`, `todo`, and `unimplemented`; `Cargo.lock` is committed and `deny.toml` enforces the dependency policy. `prototype/` remains outside Cargo and exempt from Rust CI. No fourth crate is added unless compile time or ownership genuinely hurts.

## Consequences

* `L0` logic is reusable, fast to test, and protected from accidental network or DOM coupling.
* `L2` stays thin; data processing and network calls cannot creep into the browser crate.
* Splitting or adding crates, or loosening `deny.toml`, requires a new ADR.
* `prototype/` may drift from production code by design; it is never deployed as production and is verified by its own Playwright suite.
