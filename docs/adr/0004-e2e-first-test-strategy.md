# ADR 0004 — E2E-First Test Strategy

## Status

Accepted (2026-12-17)

## Context

The prototype and planned app have many user-visible behaviors (two styles, canvas crowd, keyboard timeline, accessible tables, localized copy, reduced motion, zero console errors, WCAG checks) that unit tests cover poorly. The Rust suite already guards core demographic and privacy invariants. Writing unit tests for routine UI branches or glue code adds maintenance cost without catching browser regressions, and documentation hygiene was previously proposed as a Rust unit test despite being a plain-text check.

## Decision

* **Unit tests only for P0 invariants:** Lexis math, fail-closed provenance and curation gates, privacy/PII structural guards, source-lock parsing, and deterministic pack regeneration.
* **Playwright E2E is the primary test layer for user-visible behavior:** `e2e/` runs Chromium locally and in CI, checks key journeys, style switching, deep routes, reduced motion, zero `pageerror`/`console.error`, and axe-core serious/critical WCAG checks in ES, EN, and PT. Cross-engine runs are optional.
* **No new unit tests for routine UI or glue code.**
* **Docs hygiene is a script gate, not a unit test:** `scripts/check_docs.py` (Python 3 stdlib only) checks required governance, ADR, and classroom files, attribution strings, superseded-doc banners, stable classroom routes, forbidden counterfactual phrasing, and that reserved Gate S ADRs are not faked. It runs as a `ci.yml` step alongside existing Python script tests.

## Consequences

* The Rust test suite stays small and fast, focused on invariants that must never silently drift.
* New user-facing behavior should arrive with an E2E test; reviewers reject unit tests for trivial UI branches.
* `ci.yml` covers Rust and docs hygiene, while `e2e.yml` runs the browser suite when `prototype/**` or `e2e/**` change.
* E2E adds Node/Playwright tooling in `e2e/` only (dev-only, never shipped); `prototype/` remains dependency-free.
