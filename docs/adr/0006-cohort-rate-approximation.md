# ADR 0006 — Cohort Rate Approximation (Diagonal Choice)

## Status

No-go recorded (2026-12-16) — measured on the real HMD ESP/USA Lexis-triangle run; no cohort-rate approximation variant is adopted for production and Gate S is **not passed**. The `<= 0.5 pp` bar was not widened.

## Context

The production cohort curve uses the Lexis diagonal `S(c, a) = Π_{k=0..a-1} (1 - q(k, c + k))` (`single_year`), taking the period probability of dying at age `k` in year `c + k`. A period rate mixes two adjacent birth cohorts; the review proposed the adjacent-year average `q_avg(k) = ½(q(k, c + k) + q(k, c + k + 1))` (`adjacent_average`) as an alternative centred on cohort `c`.

The demographer sign-off (`docs/validation/science_gate.md` §7b, 2026-12-17) approved measuring both variants against the HMD cohort-specific reference (Lexis-triangle sum, `q = D / (E + 0.5·D)`, `Registered`, declared span `0..=min(90, L_hmd - c - 1, reference_year - c)`) and choosing the variant **per country** from the measured residuals. The pre-registered no-go rule says: if ESP or USA miss `<= 0.5 pp` under both variants, stop and revise the method before Task 2 breadth; do not widen tolerance after seeing results.

## Decision

Real HMD v6 downloads (pinned in `sources.lock.json`; raw files kept gitignored under `data/raw/hmd/`) were parsed from `STATS/Deaths_lexis.txt` + `STATS/Exposures_lexis.txt` and compared against UN WPP 2024 Medium cohort curves over every cohort with WPP rates (`1950..=L_hmd-1`), using the signed-off span and bar. Full per-cohort and age-band × era results are committed in `docs/validation/hmd_esp_results.json` and `docs/validation/hmd_usa_results.json`; details are in `docs/validation/science_gate.md` §8.

| Country | HMD coverage (`L_hmd`) | Cohorts compared | `single_year` `q(k,c+k)` | `adjacent_average` `½(q(k,c+k)+q(k,c+k+1))` | Measured outcome |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ESP (Spain) | 1908–2023 (`L_hmd = 2023`) | 73 (born 1950–2022) | **FAIL** — 71/73 pass; max **0.783 pp** (1951 cohort, age 9; 1950 cohort 0.692 pp at age 1) | **FAIL** — 72/73 pass; max **0.905 pp** (1950 cohort, age 38) | Neither variant meets the `<= 0.5 pp` bar → **no-go** |
| USA (United States) | 1933–2024 (`L_hmd = 2024`) | 74 (born 1950–2023) | **FAIL** — 73/74 pass; max **0.521 pp** (1950 cohort, age 73) | **PASS** — 74/74 pass; max **0.477 pp** (1950 cohort, age 73) | Per-country candidate: `adjacent_average` |

- **Measured per-country choice:** USA → `adjacent_average` is the only variant meeting the bar; ESP → neither variant qualifies, so there is no eligible per-country choice.
- **Gate decision:** because ESP misses the bar under **both** variants, the pre-registered no-go rule triggers. **Gate S Part 2 is NO-GO**; no variant is adopted into production code, tolerance remains `0.5 pp`, and Task 2 breadth is blocked pending demographer review/method revision.
- **Observed cause in the failing Spanish cohorts:** for the 1950 birth cohort, the HMD cohort-specific infant probability (from the two Lexis triangles) is `q_c(0) = 0.08143`, while the UN WPP period rate is `q(1950, 0) = 0.07451` (single-year residual `0.692 pp` at age 1). The adjacent average of the 1950 and 1951 period rates (`≈0.0736`) moves further from the cohort-specific value, leaving the 1950 cohort at `0.905 pp` across adult ages. This is a period-versus-cohort disagreement at the pre-registered bar, not a rounding effect. A post-no-go diagnostic (`science_gate.md` §8.6) shows HMD's own period rate (`0.07466`) agrees with WPP, and running HMD's period rates through both diagonals reproduces the Spanish no-go (single 0.797 pp, adjacent 0.892 pp), while USA passes with HMD period rates (0.315 / 0.207 pp); the Spanish bottleneck is the period→cohort translation/reference for those cohorts, not WPP source accuracy.

## Consequences

* Gate S is **not passed**; the real HMD ESP/USA run is recorded as **no-go** rather than silently choosing a weaker bar or a hand-picked cohort subset. Task 2 breadth and empirical band calibration remain blocked.
* Until a revised method is agreed with the demographer (for example handling infant/early-life cohort rates, `a_x`, or a different pre-registered comparison rule) and re-run against the same pinned HMD files, production `build_country_pack_from_wpp_files` keeps its current `single_year` diagonal.
* Empirical uncertainty bands stay explicitly labelled **provisional** (uncalibrated) because the optional residual-quantile calibration was not performed on a no-go result.
* ADR 0007 (pack format) remains unmeasured and is not decided here.
