# ADR 0002 — JSON-First Packs, Two-Field Provenance & Manifest-Driven Vintage

## Status

Accepted (2026-12-17) — schema v2 landed with Science Gate Part 1; cohort-rate approximation and pack-format measurement remain reserved for ADR 0006 and ADR 0007.

## Context

The project needs browser-loadable cohort packs that stay inspectable, auditable, and cheap on the wire. Earlier drafts proposed a custom binary codec before any measurement, hardcoded dataset years (`2023`, `2026`) in prose and tests, and tagged each cell with a single `CellSource` enum that conflated *where* data came from with *how reliable or estimated* it was. Science Gate review also showed that rates were tagged one year late and that uncertainty bands must be calibrated empirically rather than hand-set.

## Decision

* **JSON first:** ship CDN-Brotli-compressed JSON packs and same-origin static assets first. Adopt a binary codec only if measured wire budgets fail (for example initial transfer `<= 150 KB`, `survivors_web.wasm.br <= 300 KB`). Event context is a lazy JSON asset `events/{iso2}.{hash8}.json` outside boot and base country packs.
* **Schema v2 two-field provenance:** `PACK_SCHEMA_VERSION = 2`. Every cell carries `Geography` (`national`, `regional_direct`, `regional_scaled`) and `DataStatus` (`registered`, `model_estimate`, `backcast`, `projection`) in place of `CellSource`. Each rate is tagged by its own calendar year, and a cell inherits the weakest status along the cohort's history so far.
* **Manifest-driven vintage:** `DatasetVintage` (`wpp_vintage`, `estimates_end_year`, `reference_year`, `min_birth_year`) is loaded from the manifest and pack; library code, UI, and tests derive year bounds from it rather than hardcoding dates. The same manifest lists content-hashed packs and lazy event assets.
* **Provisional honesty:** until empirical calibration passes Gate S, uncertainty bands stay explicitly labelled provisional in UI and docs.

## Consequences

* Packs are human-readable, deterministically regenerable, and Brotli-compress well; the Colombia v2 pack is checked by a regeneration determinism test.
* Two provenance fields make "national curve never labelled regional" and weakest-status labeling testable invariants.
* Unresolved scientific choices (cohort-rate diagonal approximation and the rate-matrix versus survival-cell pack measurement) are deliberately **not** decided here; they are reserved for ADR 0006 and ADR 0007 after the HMD run and demographer sign-off.
