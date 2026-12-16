# Science Gate — Pre-Registered Methods Draft & Status

> **STATUS: GATE S PART 2 NO-GO (2026-12-16) — methods signed off 2026-12-17 (§7b); real HMD ESP/USA run executed. ESP misses the `<= 0.5 pp` bar under BOTH diagonal variants: `single_year` max 0.783 pp, `adjacent_average` max 0.905 pp. Gate S is NOT passed; tolerance was NOT widened; Task 2 breadth is blocked pending demographer review/method revision (see §8 and ADR 0006).**
> Real HMD v6 ESP/USA zips were downloaded with the locally authorized account on 2026-12-16 (credentials only in gitignored `.env`; never printed, logged or committed), pinned in `sources.lock.json`, and parsed from `STATS/Deaths_lexis.txt` + `STATS/Exposures_lexis.txt` (raw files kept gitignored under `data/raw/hmd/`).
> USA: `adjacent_average` passes 74/74 cohorts (max 0.477 pp) but `single_year` fails the 1950 cohort (0.521 pp). ESP: neither variant passes (failing cohorts 1950/1951 and 1950 respectively).
> No empirical band calibration has been performed or claimed; displayed uncertainty bands remain the hand-set **provisional** constants, labelled "provisional" in the web UI. ADR 0006 records the measured no-go; ADR 0007 remains open and unmeasured.

**Date:** 2026-12-16 (Part 1) / 2026-12-16 (Part 2 real HMD run)
**Scope:** Task S (Science Gate) Part 1 + Part 2 (real HMD ESP/USA download, reference run, ADR 0006).
**References:** `docs/reviews/2026-12-16-implementation-plans-review.md` §§2–3,
`docs/plans/2026-12-16-survivors-implementation-plan.md` Task S.

---

## 1. What is implemented and tested in Part 1

| Item | Status | Evidence / notes |
| :--- | :--- | :--- |
| `Prob(f64)` / `PctPoints(f64)` | Implemented | `survivors-core::types`; fail-closed constructors, `TryFrom<f64>`, serde as numbers, no NaN/out-of-range; `Prob::abs_diff_pct_points` is the one unit-safe conversion. `compute_lexis_cohort` takes `half_width: Prob`; `hmd_check` takes/returns `PctPoints`. |
| Two-field provenance replacing `CellSource` | Implemented | `Geography { National, RegionalDirect, RegionalScaled }` + `DataStatus { Registered, ModelEstimate, Backcast, Projection }` on every `SurvivalCell`; `CountryPack.schema_version = 2`. National CO pack cells are all `national`. |
| Rate-year tagging (fix one-year-late label) | Implemented | Rate `q_{k,c+k}` is tagged by calendar year `c+k` (the rate's own year), not `c+k+1`. Rate years `> estimates_end_year` tag `Projection`; years `< backcast_before_year` tag `Backcast`; other official WPP estimates tag `ModelEstimate`. `Registered` is reserved for verified vital-registration series (e.g. HMD reference cells). |
| Weakest status along cohort history | Implemented | Ordering strongest → weakest: `Registered > ModelEstimate > Backcast > Projection` (`DataStatus::strength` / `weakest`). Cell at exact age `a` carries the weakest status over rate years `c..=c+a-1` (and `c` at age 0). Once a cohort has a Backcast/Projection rate, its later cells stay at that weakest status. |
| Pinned provenance requirements | Passing | Colombian 1949 cohort age 1 = `Backcast`; 2024+ rate years tag `Projection` (e.g. born-2023 cohort age 1 `ModelEstimate` [2023 rate], age 2 `Projection` [2024 rate]); national curves never labelled regional. Tests: `provenance_tags_each_rate_by_its_own_year`, `national_curve_never_labeled_regional`, `real_colombia_wpp2024_slice_matches_verified_checkpoints`. |
| HMD checker hardening | Implemented | `check_hmd_cohort_accuracy(computed, hmd_rows, threshold_pp: PctPoints, age_span: RangeInclusive<u16>)` requires full overlap of the declared inclusive age span; missing/duplicate/inverted/out-of-range values fail closed (`passed=false`, `max_abs_error_pp=None`). Test: `hmd_check_requires_full_declared_age_span`. |
| `hmd_reference.rs` | Implemented (synthetic + real ESP/USA run) | `hmd_reference_cohort` / `hmd_reference_cohorts` build cohort survival from typed HMD Lexis-triangle deaths/exposures; no `bltcoh_1x1` dependency. Covers every cohort from `min_birth_year` through `reference_year`; fails closed on missing/duplicate/invalid cells. Test: `hmd_reference_covers_every_cohort_from_min_birth_year` (synthetic 1950–1954 fixture); real HMD files parsed and checked in §8. |
| Real HMD runner (`hmd_run.rs` + CLI `hmd-cohort-check`) | Implemented, run executed (§8) | Parses real HMD `Deaths_lexis.txt` + `Exposures_lexis.txt` (Total column, triangle derived from HMD `Cohort` column, `110+` rows skipped), loads UN WPP `qx`, runs `hmd_reference_cohorts` + `check_hmd_cohort_accuracy` for cohorts `min_birth_year..=last_hmd_year - 1` with both diagonal variants and signed-off span. Test: `parses_lexis_rows_by_cohort_column_and_skips_open_ended_age`. Real WPP `.csv.gz` files are multi-member gzip; `read_wpp_qx_into` now uses `MultiGzDecoder`. |
| HMD ESP/USA downloads pinned | Done | `sources.lock.json` entries `hmd_v6_esp_zip` / `hmd_v6_usa_zip` with bytes, SHA-256, URL, retrieval date 2026-12-16, licence CC BY 4.0; raw downloads gitignored under `data/raw/hmd/`. |
| `RateScenarios { low, mid, high }` scaffolding | Implemented (provisional, uncalibrated) | `compute_lexis_cohort_scenarios` computes each bound column from one complete rate schedule (`s_low` ← high-mortality schedule, `s_mid` ← mid, `s_high` ← low-mortality schedule) so losses/gaps along a column are internally consistent; validates equal lengths, `q ∈ [0,1]`, `low ≤ mid ≤ high`. Test: `scenario_bands_keep_losses_and_gaps_consistent`. **No empirical calibration or validated bands claimed.** |
| CO pack regenerated | Deterministic | `crates/survivors-web/packs/CO.json`, schema v2; test `pack_regeneration_is_deterministic_and_matches_committed_co_pack` rebuilds from the pinned WPP fixture and compares. UI shows provenance label and "provisional bands" disclaimer in ES/PT/EN. |
| Pre-1950 source dossier | Drafted | `data/curation/pre1950_sources.md` covers all 10 countries with source, licence, verified coverage, first supported birth year and verify-status. |
| Docs | This file + ADR 0006 | Pre-registered methods signed off (§7b) and applied in §8; ADR 0006 records the measured no-go; ADR 0007 remains open/unmeasured; remaining items in §4. |

Current verification: `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets -- -D warnings`,
`cargo nextest run --workspace` → **26 tests passed**; `python3 scripts/check_docs.py --self-test` and
`python3 scripts/check_docs.py` pass.

---

## 2. Pre-registered methods (SIGNED OFF 2026-12-17 in §7b — applied as pre-registered in §8)

### 2.1 HMD-derived cohort reference construction

- **Inputs:** HMD Lexis-triangle deaths and exposures (`HmdLexisCell { age, calendar_year, triangle, deaths, exposure }`), typed input in `crates/survivors-data/src/hmd_reference.rs`. No HMD cohort life table (`bltcoh_1x1`) is used, because HMD publishes none for USA/Canada and only pre-1935 cohorts for Spain/Sweden.
- **Cohort identity:** for cohort born in calendar year `c` at exact age `x`:
  - `Upper` triangle at `(age = x, year = c + x)` (younger cohort born `year - age`), plus
  - `Lower` triangle at `(age = x, year = c + x + 1)` (older cohort born `year - age - 1`).
  - `D_c(x) = D_upper(x, c+x) + D_lower(x, c+x+1)`; `E_c(x) = E_upper(...) + E_lower(...)`.
- **Probability of dying:** proposed `q_c(x) = D_c(x) / (E_c(x) + 0.5 · D_c(x))` (uniform-in-interval deaths, `a_x = 0.5`; equivalent to `m/(1 + 0.5m)`). Inputs must be finite, deaths ≥ 0, exposure > 0, `D ≤ 2E` so `q ∈ [0,1]`; missing/duplicate cells fail closed.
- **Curve:** `S(c, a) = Π_{x=0}^{a-1}(1 − q_c(x))`, ages `0..=min(100, reference_year − c)`; reference curve has exact bounds (`s_low = s_mid = s_high`) and provenance `Geography::National`, `DataStatus::Registered`. Cohorts are built for every `c` from `min_birth_year` through `reference_year` (synthetic-tested).
- **Open for demographer sign-off:**
  - Confirm the HMD file column convention for `Upper` / `Lower` triangles matches our identity (verify against HMD `Deaths_lexis`/`Exposures_lexis` documentation and a known cohort).
  - Confirm `a_x = 0.5` vs deriving interval-specific `a_x` from Lexis geometry (or constant-force `q = 1 − exp(−m)`).
  - Confirm whether HMD reference cells should be labelled `Registered` or `ModelEstimate` for countries whose HMD series includes adjustments.

### 2.2 Comparison age span and accuracy bar (pre-registration DRAFT)

- **Bar:** `max |S_computed(c,a) − S_HMD(c,a)| ≤ 0.5 percentage points` across the **full declared age span** for every cohort from the country's declared `min_birth_year`. The checker (`check_hmd_cohort_accuracy`) fails closed on any missing age in the declared span; no pass on a single overlapping age; duplicate HMD ages or inverted spans fail closed; no post-hoc tolerance widening.
- **Proposed declared age span per cohort `c`:** `0..=min(90, L_hmd − c − 1, reference_year − c)` where `L_hmd` is the last HMD period year available for the country (because age `x` requires triangles in years `c+x` and `c+x+1`). The 90-year cap and treatment of cohorts with `L_hmd − c − 1 < 0` (no comparable ages) are **proposed and pending demographer sign-off**.
- **Two questions kept separate:**
  1. **Data agreement:** WPP-derived curves vs HMD-derived reference curve.
  2. **Method accuracy:** diagonal approximation (§2.5 of the review) vs cohort-specific HMD reference.
- **No-go rule:** if ESP or USA miss `≤ 0.5 pp` under both diagonal variants (single-year `q(k, c+k)` and adjacent-year average `½(q(k,c+k)+q(k,c+k+1))`), stop and revise the method before Task 2 breadth; do not widen tolerance after seeing results.

### 2.3 Band calibration method (proposed; NOT run)

- **Inputs:** WPP-derived vs HMD-derived residuals `S_WPP(c,a) − S_HMD(c,a)` in the HMD countries (ESP and USA first; other HMD countries after their credentials/downloads are available), stratified by **age band** (proposed: 0, 1–4, 5–14, 15–44, 45–64, 65–84, 85+) and **era** (proposed: 1950–1973, 1974–1999, 2000–`estimates_end_year`).
- **Scenario construction:** convert calibrated residual envelopes by age band/era into **low and high q schedules** (`RateScenarios { low, mid, high }`) for each cohort, enforcing `low ≤ mid ≤ high` per exact age; `losses` and `gaps` are then computed within one scenario (`compute_lexis_cohort_scenarios`), never by a constant ± around S. The statistical definition of the envelope (e.g. empirical quantiles vs min/max) is **proposed and pending demographer sign-off**.
- **WPP-only countries:** transfer residual envelopes from the HMD countries by age band and era; no hand-set constants left in ingest code once calibration output lands (with provenance).
- **Brass backcasts:** bound the backcast by the spread between alternative anchors (LAMBdA, DANE, HLTDB); requires resolving the pre-1950 anchor citations and licence/redistribution status.
- **Current state:** `provisional_base_half_width` in `crates/survivors-data/src/ingest_real.rs` and the 0.3 pp projection surcharge in `survivors-core::lexis` remain hand-set **provisional** constants, labelled as such in UI copy. Task S DoD is **not met** until this section is calibrated, reviewed and recorded here.

### 2.4 Splice rules (proposed)

| Boundary | Proposed rule | Status |
| :--- | :--- | :--- |
| Backcast → WPP at 1950 | Brass-logit (level-only, preserving 1950 age pattern) anchored to 1950 WPP e0 and cited pre-1950 anchors; no jump in S at the boundary; rates from pre-1950 years tag `Backcast`, 1950+ WPP estimates tag `ModelEstimate`, and cells from cohorts born before 1950 keep the weakest status (`Backcast`) along their whole history. Check Colombia's 1944–1955 infant-mortality slope (~7/1,000/yr before 1950 vs ~3/1,000/yr after) against LAMBdA's own series. Move pre-1950 anchors from code constants into `sources.lock.json`; the uncited 1935 anchor must be sourced or dropped. | Implemented provenance; slope check & anchor lock entries **TODO** (need LAMBdA access/licence verification and demographer sign-off) |
| HMD → WPP projections after HMD's last year | Use HMD Lexis-derived rates for rate years covered by HMD; switch to UN WPP Medium projection rates for rate years after HMD's last year, tag `Projection`; do not extrapolate HMD rates. Cohorts whose history includes a projection rate carry weakest status `Projection` from that age on. | Rule proposed; HMD data pipeline **blocked on credentials** |
| National → regional | National curves carry `Geography::National` and must never be labelled regional. Regional direct curves require direct regional vital registration/census data (`RegionalDirect`); scaled regional shares must be tagged `RegionalScaled`. Regional ingest/publication is Task 5. | Core provenance enforced and tested; regional data **not in scope** here |

### 2.5 Intercensal and Admin-1 validation details (proposed; to be signed off before running)

- **National non-HMD bar:** `≤ 2.5 pp` intercensal residual; **Admin-1 bar:** at least 3 anchor decades and `≤ 3.0 pp`.
- **Proposed details requiring demographer agreement BEFORE the run:**
  - ages/bands used for the comparison (note: in Colombia, ages with least emigration are children, who are also the most undercounted in censuses — this trade-off must be decided in advance);
  - census-coverage correction method and data source (e.g. UN WPP / CELADE completeness estimates);
  - age-heaping assessment (Whipple index / Myers blended index) and whether any smoothing is allowed (no smoothing without sign-off);
  - emigration handling: open-cohort survival vs closed-cohort assumption, ages/bands excluded or adjusted, and treatment of migration between census dates;
  - exact anchor decades used for Admin-1 and how boundary/lineage changes are handled (requires the minimal region lineage model before Task 5);
  - reporting format in `validation.json` (`science_gate` section) with residuals by age band and era.
- **Status:** NOT pre-registered/signed off yet; no intercensal/Admin-1 run has been performed.

---

## 3. Provenance ordering (normative)

`Registered > ModelEstimate > Backcast > Projection` (strongest → weakest).

Rationale: observed vital-registration/census-derived data (`Registered`) is strongest; official
model-based estimates (`ModelEstimate`, e.g. UN WPP estimates) are next; reconstructed historical
backcasts from sparse anchors (`Backcast`, e.g. Colombia 1935–1949 Brass-logit) are weaker; future
projection scenarios (`Projection`, rate years after `estimates_end_year`) are weakest. A displayed
survival value at age `a` reports the weakest status among all rates applied up to age `a`; it never
upgrades back after a weaker rate enters. Geography and data status are independent: a national
curve can be `Backcast`/`ModelEstimate`/`Projection`, and never `RegionalDirect`/`RegionalScaled`.

---

## 4. Blocked / remaining Task S items (Gate S is NOT passed — no-go)

1. **HMD ESP/USA real run — DONE, NO-GO (§8):** real HMD v6 ESP/USA zips downloaded 2026-12-16 with the
   locally authorized account, pinned in `sources.lock.json`, parsed and checked against UN WPP 2024
   under both diagonal variants. ESP misses the `<= 0.5 pp` bar under both variants, so the
   pre-registered no-go rule triggered. **Gate S is not passed; Task 2 breadth is blocked pending
   demographer review and a revised pre-registered method.** Other HMD countries (CA/FR/SE/JP) have
   not been downloaded or ingested yet.
2. **Demographer review after no-go (BLOCKED):** methods §2.1–2.5 were signed off 2026-12-17 (§7b);
   the ESP no-go now needs a written method revision (without widening the bar) before any re-run.
3. **ADR 0006 diagonal choice — DONE (no-go recorded):** `docs/adr/0006-cohort-rate-approximation.md`
   records the measured results for both variants per country. USA `adjacent_average` passed 74/74
   (max 0.477 pp) while `single_year` failed 1950 (0.521 pp); ESP passed under neither variant
   (single-year 1951 max 0.783 pp; adjacent-average 1950 max 0.905 pp). No variant adopted.
4. **ADR 0007 pack format (TODO):** measure today's per-cell S pack against a rate-matrix pack
   (rates per 100,000 or log scale + scenario matrices + run-length provenance, curves computed
   client-side in `survivors-core`) before deciding. Not measured or created yet.
5. **Empirical bands (TODO, BLOCKED by no-go):** not calibrated; optional residual-quantile
   prototype was not produced because results were not green. Keep `provisional_base_half_width` and
   the projection surcharge and the explicit "provisional" labels until a method revision passes and
   calibration is reviewed. Also align prototype band method with Rust core (main tree / prototype
   not edited in this worktree).
6. **Splices/anchors (TODO):** check Colombia 1944–1955 infant-mortality slope against LAMBdA; move
   all pre-1950 anchors into `sources.lock.json` with citations (1935 anchor accepted by §7b #6
   pending citation); write/verify HMD→WPP and national→regional splice handling end-to-end when a
   passing HMD method lands.
7. **Pre-1950 coverage gaps (BLOCKED on sources):** BR/MX/AR 1926–1949, CO 1926–1934, US 1926–1932,
   JP 1926–1946; verify LAMBdA/HLD licences and redistribution before committing real slices (see
   `data/curation/pre1950_sources.md`).
8. **`validation.json` `science_gate` section (TODO):** emit once a passing §2 run is available.
9. **Task 2 fixture licensing rule (applies next):** commit real slices only from HMD, WPP, Natural
   Earth and Wikidata; synthetic fixtures in real schema for IPUMS, LAMBdA, ACLED and EM-DAT; drop
   `WireTwinServer`; CI never touches the network.
10. **No-go rule: TRIGGERED (ESP both variants).** Do not widen the 0.5 pp bar or hand-pick cohorts;
    revise the pre-registered method with the demographer and re-run against the same pinned files.

---

## 5. Sources checked for this draft (2026-12-16)

- `docs/reviews/2026-12-16-implementation-plans-review.md` §§2–3.
- `docs/plans/2026-12-16-survivors-implementation-plan.md` Task S.
- HMD Data Availability: <https://www.mortality.org/Data/DataAvailability>.
- HLD Data Availability: <https://www.lifetable.de/Data/DataAvailability>.
- LAMBdA 2 overview: <https://www.ssc.wisc.edu/cdha/latinmortality2/?page_id=11>.


---

## 6. HMD access probe (2026-12-17, BlueHarbor)

Attempted before asking for credentials ("try scraping HMD first"):

- `GET https://www.mortality.org/` → 200 (public portal; contains Login/Register links and STMF info).
- `GET https://www.mortality.org/Data/ZippedDataFiles` → 200 (public HTML index listing 424 zip links: by-statistic `births/deaths/population/exposures/lt_*/e0_*` and by-country `AUS.zip … USA.zip`, `ESP.zip`, `SWE.zip`, `JPN.zip`, `FRATNP.zip`, `CAN.zip`).
- **Every actual data link tested returned `302 Found → /Account/Login`** (HTML login page, 200 after redirect):
  - `/File/GetDocument/hmd.v6/zip/by_statistic/e0_per.zip`
  - `/File/GetDocument/hmd.v6/zip/by_country/USA.zip`, `ESP.zip`, `SWE.zip`
  - `/File/GetDocument/hmd.v6/USA/STATS/bltper_1x1.txt`, `ESP/STATS/bltper_1x1.txt`
  - `/File/GetDocument/Public/STMF/Outputs/ESPstmfout.csv` (STMF outputs also login-gated)
  - Legacy `/hmd/USA/STATS/bltper_1x1.txt` paths → 404.
- Only documentation/metadata assets are public (e.g. `/File/GetDocument/Public/country_codes.csv` 200, STMF methodology PDFs linked from the public STMF page).
- `rscr` CLI/daemon (via shared host daemon) reproduces the same result for the zipped-files page: public index, login-gated downloads.

**Conclusion:** HMD is not scrapable anonymously; this is an authentication gate, not a JS/WAF/anti-bot obstacle. Proceed only with a user-provided HMD account (e.g. `HMD_EMAIL`/`HMD_PASSWORD` in a local env, never committed) or user-downloaded `ESP.zip`/`USA.zip` placed in a local raw-data directory, then SHA-256-pin the real files in `sources.lock.json`. No credentials were guessed, bypassed, or stored.

---

## 7. Questions for demographer sign-off (pending human expert reply)

Proposed defaults in brackets; the expert may confirm all or amend any item. No empirical run or Gate S pass is claimed until these are signed with name/date.

1. **HMD Lexis-triangle reference identity & `a_x`:** confirm cohort deaths/exposures = `Upper(age x, year c+x) + Lower(age x, year c+x+1)` and `q_c(x) = D / (E + 0.5·D)` (uniform `a_x = 0.5`) versus constant-force `q = 1 − exp(−D/E)` or HMD's own age-specific `a_x` (especially infancy). [default: `a_x = 0.5` uniform, unless you specify HMD's `a_x` file convention.]
2. **HMD reference provenance label:** should HMD-derived reference cells be tagged `Registered` (observed vital registration, even where HMD applies adjustments) or `ModelEstimate`? [default: `Registered` for HMD reference cells only; WPP estimates = `ModelEstimate`.]
3. **Declared comparison age span for the `≤ 0.5 pp` bar:** per cohort `c`, `0..=min(90, L_hmd − c − 1, reference_year − c)` where `L_hmd` is the last HMD period year; cohorts with no overlapping age are excluded with a recorded reason; no post-hoc tolerance widening. [default: as stated; alternative is a fixed 0–90 span with explicit missing-age policy.]
4. **Diagonal approximation choice (ADR 0006):** compare `q(k, c+k)` vs adjacent-year average `½(q(k, c+k) + q(k, c+k+1))` against the HMD ESP/USA reference; should one global variant be chosen for all countries, or may the choice be per country? [default: choose one global variant with lower max/mean residual across both ESP and USA, unless residuals disagree.]
5. **Empirical band calibration:** derive low/high **rate scenarios** (not ± offsets around S) from WPP-vs-HMD residual distributions by age band × era on the six HMD countries and transfer to non-HMD countries; bound Brass backcasts by the spread across LAMBdA/DANE/HLTDB anchors; calibrate projection uncertainty separately from past WPP projection errors. Which residual quantiles (e.g. 5th/95th vs 10th/90th), age bands and era bins do you approve? [default: 10th/90th residual quantiles, age bands 0, 1–4, 5–14, 15–44, 45–64, 65–84, 85+, eras pre-1950/1950–74/1975–99/2000–23, to be confirmed after seeing residual plots.]
6. **Splice rules & anchors:** is the 1935 `e0 = 36.2` anchor acceptable (needs a citable source) or should pre-1935 Colombia be dropped/another anchor used? Colombia's Brass interpolation gives infant mortality ~170→127 per 1,000 across 1944–1950 vs ~127→112 in 1950–55 (WPP); should we smooth/cap the backcast slope against LAMBdA's 1945–1955 series? [default: keep backcast only with a pinned anchor citation; check/cap slope against LAMBdA; record splice rule in `splice.rs` and `sources.lock.json`.]
7. **Intercensal & Admin-1 validation method:** national non-HMD residual `≤ 2.5 pp` and Admin-1 `≥ 3` anchor decades & `≤ 3.0 pp` are thresholds only. Which age bands (children vs low-emigration adult bands), census-coverage correction source, age-heaping treatment (Whipple/Myers; no smoothing without sign-off), emigration adjustment, and boundary-lineage handling do you approve? [default: propose after your guidance; do not run before sign-off.]
8. **Provenance ordering:** strongest→weakest `Registered > ModelEstimate > Backcast > Projection`; displayed survival carries the weakest status along the cohort's history so far. [default: keep as implemented; confirm Backcast vs Projection ordering.]


---

## 7b. Demographer sign-off answers (recorded 2026-12-17)

Project sponsor acting as demographer reviewer answered the §7 questions in writing on 2026-12-17. **Status: SIGNED OFF (conditional only on the empirical HMD run producing results as pre-registered; no tolerance widening).**

| # | Question | Decision |
| :--- | :--- | :--- |
| 1 | HMD Lexis-triangle identity & `a_x` | **Approved** as proposed: `D_c(x)=Upper(x,c+x)+Lower(x,c+x+1)`, `E_c(x)` likewise, `q_c(x)=D/(E+0.5·D)` (`a_x=0.5` uniform). |
| 2 | HMD reference provenance label | **Yes**: HMD reference cells tagged `Registered`; WPP estimates remain `ModelEstimate`. |
| 3 | Declared comparison age span for `≤ 0.5 pp` | **Yes**: `0..=min(90, L_hmd − c − 1, reference_year − c)` per cohort from `min_birth_year`; no post-hoc tolerance widening. |
| 4 | Diagonal approximation (ADR 0006) | **Approved, and may differ by country**: choose `q(k,c+k)` vs adjacent-year average `½(q(k,c+k)+q(k,c+k+1))` per country based on measured residual against the HMD reference. |
| 5 | Empirical band calibration | **Yes, use residual quantiles** as proposed: low/high rate scenarios from WPP-vs-HMD residuals by age band × era on the 6 HMD countries (10th/90th quantiles, bands `0, 1–4, 5–14, 15–44, 45–64, 65–84, 85+`, eras pre-1950/1950–74/1975–99/2000–23), Brass backcasts bounded by LAMBdA/DANE/HLTDB spread, projections calibrated separately; report residual plots before finalizing bands. |
| 6 | Splices & 1935 anchor | **Accept the 1935 anchor (with citation) and maintain the current steepness** (no cap/smoothing against LAMBdA 1945–55; document the choice in the splice rule). |
| 7 | Intercensal & Admin-1 validation | **Yes, use the proposed method** (national non-HMD `≤ 2.5 pp`; Admin-1 `≥ 3` anchor decades and `≤ 3.0 pp`; thresholds pre-registered), and **document the details in footnotes** in this file (age bands, coverage correction source, age-heaping treatment, emigration handling, boundary-lineage rule). |
| 8 | Provenance ordering | **Confirmed**: strongest→weakest `Registered > ModelEstimate > Backcast > Projection`; displayed value carries the weakest status along the cohort history so far. |

Advisor identity/date: project sponsor acting as demographer reviewer, 2026-12-17 (email on file locally; not reproduced in repo).

---

## 8. Gate S Part 2 — real HMD ESP/USA run (2026-12-16) — NO-GO

### 8.1 Downloads and pinned sources

HMD login used the locally authorized account from gitignored `./.env` (ASP.NET cookie jar + anti-forgery form token; no captcha/2FA; credentials and cookies never printed, logged or committed). Raw zips are kept gitignored under `data/raw/hmd/`; only checksums/URLs are committed in `sources.lock.json`.

| Country | URL | Bytes | SHA-256 | HMD coverage (file metadata) | Licence | Retrieved |
| :--- | :--- | ---: | :--- | :--- | :--- | :--- |
| ESP | `https://www.mortality.org/File/GetDocument/hmd.v6/zip/by_country/ESP.zip` | 8,740,497 | `27f6aad72a09e7c2a56801453f51b36db80d58daa3ef3ed0650df970f4ab8b6b` | 1908–2023 (Last modified 20 Feb 2025) | CC BY 4.0 | 2026-12-16 |
| USA | `https://www.mortality.org/File/GetDocument/hmd.v6/zip/by_country/USA.zip` | 7,646,694 | `48d2689b5af36bafbbe196db4d62acabd4caf48ab99c4d36e030653a9a43379e` | 1933–2024 (Last modified 09 Jun 2026) | CC BY 4.0 | 2026-12-16 |

Extracted raw files used by the run (gitignored under `data/raw/hmd/{ESP,USA}/`):

| File | Bytes | SHA-256 |
| :--- | ---: | :--- |
| `ESP/STATS/Deaths_lexis.txt` | 1,461,399 | `9038482afed79b5370fb16df4ff0111f8e789dd8dc646881a543a03783a95f8a` |
| `ESP/STATS/Exposures_lexis.txt` | 1,461,402 | `0374698461dfa67113e54351f7dd9358f1683e75c350c48a5e35caea1a5b17f9` |
| `USA/STATS/Deaths_lexis.txt` | 1,179,430 | `277e24148de600fec41c6934b9a7e217846756125cdfc973ad9989f889a49a1b` |
| `USA/STATS/Exposures_lexis.txt` | 1,179,433 | `cc3fa5a36c4bf7a2a0d08f0c680b8675c61453f34738a6e746e08d7609c3c584` |

The pinned UN WPP 2024 files in `sources.lock.json` were also fetched to gitignored `data/raw/wpp/` and matched the lock exactly (200,036,668 bytes `7ad8748f…`; 203,785,578 bytes `ca2977c7…`).

### 8.2 Commands and method applied

```bash
cargo build --release -p survivors-data
./target/release/survivors-data hmd-cohort-check ES \
  data/raw/hmd/ESP/Deaths_lexis.txt data/raw/hmd/ESP/Exposures_lexis.txt \
  sources.lock.json \
  data/raw/wpp/WPP2024_Life_Table_Complete_Medium_Both_1950-2023.csv.gz \
  data/raw/wpp/WPP2024_Life_Table_Complete_Medium_Both_2024-2100.csv.gz \
  > docs/validation/hmd_esp_results.json
./target/release/survivors-data hmd-cohort-check US \
  data/raw/hmd/USA/Deaths_lexis.txt data/raw/hmd/USA/Exposures_lexis.txt \
  sources.lock.json \
  data/raw/wpp/WPP2024_Life_Table_Complete_Medium_Both_1950-2023.csv.gz \
  data/raw/wpp/WPP2024_Life_Table_Complete_Medium_Both_2024-2100.csv.gz \
  > docs/validation/hmd_usa_results.json
```

- `ES` / `US` are the UN WPP `ISO2_code` lookup values; HMD country codes are `ESP` / `USA`.
- Parser: HMD `Deaths_lexis.txt` + `Exposures_lexis.txt` `Total` column; rows matched by `(age, year, triangle)` where `Cohort == Year - Age` is `Upper` and `Year - Age - 1` is `Lower`; `110+` rows skipped. Triangles from calendar years before `min_birth_year` are ignored (HMD ESP has 20 zero-exposure old-age rows in 1909–1927 that cannot belong to cohorts born 1935+).
- Reference: `hmd_reference_cohorts` built every cohort from `min_birth_year` (1935) through `L_hmd` with the signed-off identity `D_c(x) = Upper(x, c+x) + Lower(x, c+x+1)`, `E_c(x)` likewise, `q_c(x) = D/(E + 0.5·D)` (`a_x = 0.5`), provenance `National` + `Registered` (built with reference year `= L_hmd`, because triangles only exist through `L_hmd`).
- Comparison: UN WPP 2024 Medium cohort curves under `single_year` `q(k, c+k)` and `adjacent_average` `½(q(k, c+k) + q(k, c+k+1))`; `check_hmd_cohort_accuracy` with threshold `<= 0.5 pp` and signed-off span `0..=min(90, L_hmd - c - 1, reference_year - c)` on every compared cohort. `read_wpp_qx_into` was switched from `GzDecoder` to `MultiGzDecoder` because the real WPP files are multi-member gzip.
- Sanity check: the same HMD triangle formula for Spain cohort 1930 differs from HMD's published `bltcoh_1x1` by at most 0.25 pp (infancy, expected from the signed-off uniform `a_x = 0.5` vs HMD's `a_x = 0.31`).

### 8.3 Cohort coverage and exclusions

| Country | `L_hmd` | HMD reference cohorts built | Compared cohorts | Excluded cohorts (with reason) |
| :--- | ---: | :--- | :--- | :--- |
| ESP | 2023 | 1935–2023 (`89`) | 1950–2022 (`73`) | 1935–1949 (`15`): no UN WPP 2024 rates before 1950; 2023–2026 (`4`): `L_hmd - c - 1 < 0`, no comparable ages |
| USA | 2024 | 1935–2024 (`90`) | 1950–2023 (`74`) | 1935–1949 (`15`): no UN WPP 2024 rates before 1950; 2024–2026 (`3`): `L_hmd - c - 1 < 0`, no comparable ages |

Cohorts born `L_hmd - 1` have declared span `0..=0` (exact age 0 only, `S = 1`).

### 8.4 Results (pre-registered `<= 0.5 pp` bar, not widened)

| Country | Variant | Passed | Failed cohorts (max abs error pp @ age) | Overall max abs error (pp) |
| :--- | :--- | ---: | :--- | ---: |
| ESP | `single_year` | 71/73 | 1950 (0.692 @ 1), 1951 (**0.783** @ 9) | **0.783** |
| ESP | `adjacent_average` | 72/73 | 1950 (**0.905** @ 38) | **0.905** |
| USA | `single_year` | 73/74 | 1950 (**0.521** @ 73) | **0.521** |
| USA | `adjacent_average` | **74/74** | none | **0.477** |

Cohorts above `0.3 pp`: ESP `single_year` — 1951 (0.783), 1950 (0.692), 1960 (0.329 @ age 1), 1952 (0.310 @ age 67); ESP `adjacent_average` — 1950 (0.905); USA `single_year` — 1950 (0.521), 1958 (0.420 @ age 65), 1953 (0.323 @ age 70); USA `adjacent_average` — 1950 (0.477), 1958 (0.332 @ age 63). Full per-cohort results (all 73/74 cohorts, span, pass/fail, worst age) and the complete residual matrix are committed in `docs/validation/hmd_esp_results.json` and `docs/validation/hmd_usa_results.json`.

Residuals `S_WPP - S_HMD` in percentage points by signed-off age band × era (era = cohort birth-year bin: `pre-1950`, `1950-74`, `1975-99`, `2000+`; `pre-1950` has no WPP cohorts; age band `0` contains only exact age 0 where `S = 1`, so infant-mortality error at age 1 appears in band `1-4`):

**ESP**

| Age band | Era | n ages | Single mean | Single max abs | Adjacent mean | Adjacent max abs |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| 0 | 1950-74 | 25 | +0.000 | 0.000 | +0.000 | 0.000 |
| 1-4 | 1950-74 | 100 | -0.033 | 0.745 | +0.102 | 0.899 |
| 5-14 | 1950-74 | 250 | -0.052 | 0.783 | +0.103 | 0.903 |
| 15-44 | 1950-74 | 750 | -0.063 | 0.770 | +0.101 | 0.905 |
| 45-64 | 1950-74 | 364 | -0.087 | 0.753 | +0.108 | 0.899 |
| 65-84 | 1950-74 | 36 | -0.088 | 0.615 | +0.188 | 0.788 |
| 0 | 1975-99 | 25 | +0.000 | 0.000 | +0.000 | 0.000 |
| 1-4 | 1975-99 | 100 | +0.005 | 0.039 | +0.035 | 0.111 |
| 5-14 | 1975-99 | 250 | +0.002 | 0.040 | +0.035 | 0.110 |
| 15-44 | 1975-99 | 519 | -0.007 | 0.101 | +0.042 | 0.120 |
| 45-64 | 1975-99 | 6 | -0.036 | 0.094 | +0.068 | 0.087 |
| 0 | 2000+ | 23 | +0.000 | 0.000 | +0.000 | 0.000 |
| 1-4 | 2000+ | 82 | -0.002 | 0.020 | +0.003 | 0.022 |
| 5-14 | 2000+ | 135 | -0.005 | 0.019 | +0.002 | 0.026 |
| 15-44 | 2000+ | 36 | -0.010 | 0.019 | -0.000 | 0.010 |

**USA**

| Age band | Era | n ages | Single mean | Single max abs | Adjacent mean | Adjacent max abs |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| 0 | 1950-74 | 25 | +0.000 | 0.000 | +0.000 | 0.000 |
| 1-4 | 1950-74 | 100 | +0.002 | 0.202 | +0.036 | 0.169 |
| 5-14 | 1950-74 | 250 | -0.002 | 0.202 | +0.037 | 0.168 |
| 15-44 | 1950-74 | 750 | -0.018 | 0.257 | +0.031 | 0.195 |
| 45-64 | 1950-74 | 380 | -0.066 | 0.389 | -0.013 | 0.332 |
| 65-84 | 1950-74 | 45 | -0.149 | 0.521 | -0.163 | 0.477 |
| 0 | 1975-99 | 25 | +0.000 | 0.000 | +0.000 | 0.000 |
| 1-4 | 1975-99 | 100 | -0.004 | 0.023 | +0.014 | 0.044 |
| 5-14 | 1975-99 | 250 | -0.007 | 0.027 | +0.014 | 0.047 |
| 15-44 | 1975-99 | 540 | -0.012 | 0.083 | +0.012 | 0.074 |
| 45-64 | 1975-99 | 10 | +0.029 | 0.101 | +0.037 | 0.121 |
| 0 | 2000+ | 24 | +0.000 | 0.000 | +0.000 | 0.000 |
| 1-4 | 2000+ | 86 | +0.011 | 0.046 | +0.016 | 0.049 |
| 5-14 | 2000+ | 145 | +0.004 | 0.049 | +0.010 | 0.053 |
| 15-44 | 2000+ | 45 | -0.007 | 0.039 | -0.003 | 0.031 |

Mechanism in the failing Spanish cohorts: for the 1950 cohort, HMD cohort-specific `q_c(0) = 0.08143` (triangle sum) vs UN WPP period `q(1950, 0) = 0.07451`, giving a `single_year` residual of `+0.692 pp` at age 1; `adjacent_average` of the 1950/1951 period rates (`≈0.0736`) is even lower, so the 1950 cohort reaches `+0.905 pp` by age 38. For the 1951 cohort `single_year` max is `0.783 pp` at age 9 while `adjacent_average` stays within `0.113 pp`. A post-no-go diagnostic (§8.6) shows this is driven by period-vs-cohort differences, not by UN WPP data quality: HMD's own published period rate `q(1950, 0) = 0.07466` agrees closely with WPP, and driving the same diagonal variants with HMD's period rates reproduces the Spanish failures.

### 8.5 Decision

- **Pre-registered no-go rule triggered:** ESP misses `<= 0.5 pp` under both diagonal variants. Gate S is **not passed**; the bar was **not** widened and no cohorts were dropped.
- **Measured per-country comparison recorded in ADR 0006:** USA's only qualifying variant is `adjacent_average` (74/74; max 0.477 pp) while `single_year` fails (0.521 pp); ESP has no qualifying variant. No variant is adopted into production code; production keeps `single_year` until a demographer-approved revision is re-run against the same pinned files.
- **Remaining:** method revision + demographer review before Task 2 breadth; empirical band calibration was **not** performed (optional residual-quantile prototype skipped because results are not green) and bands remain explicitly provisional; ADR 0007 remains open/unmeasured; splices/pre-1950 anchors remain as listed in §4.


### 8.6 Post-no-go diagnostic (2026-12-17, same pinned files — not a gate re-run)

**Purpose.** Separate the effect of the period→cohort diagonal approximation from WPP-vs-HMD data disagreement before choosing a method revision. This diagnostic changes neither the pre-registered `<= 0.5 pp` bar nor the gate decision.

**Reproducible Rust command (integrated 2026-12-17; no new crate dependency).** `survivors-data hmd-period-diagnostic` parses HMD's published `STATS/bltper_1x1.txt` period `qx` table (`parse_hmd_period_qx`, fail-closed) and drives the existing `check_hmd_country` checker with the same HMD Lexis cohort reference and declared span, using a diagnostic vintage capped at `L_hmd` (so no WPP projections are needed). Build and run against the gitignored raw files:

```bash
cargo build --release -p survivors-data
./target/release/survivors-data hmd-period-diagnostic ES \
  data/raw/hmd/ESP/STATS/bltper_1x1.txt \
  data/raw/hmd/ESP/STATS/Deaths_lexis.txt \
  data/raw/hmd/ESP/STATS/Exposures_lexis.txt sources.lock.json
./target/release/survivors-data hmd-period-diagnostic US \
  data/raw/hmd/USA/STATS/bltper_1x1.txt \
  data/raw/hmd/USA/STATS/Deaths_lexis.txt \
  data/raw/hmd/USA/STATS/Exposures_lexis.txt sources.lock.json
```

Output JSON wraps `{"driver":"hmd_bltper_1x1","iso2":...,"period_table_year_range":[...],"last_hmd_year":...,"report":...}`; verified 2026-12-17: ESP 71/73 single (max 0.797 pp, 1951 @ age 9; 1950 0.677 @ age 1), 72/73 adjacent (max 0.892 pp, 1950 @ age 38); USA 74/74 both (single max 0.315 pp, 1951 @ age 70; adjacent max 0.207 pp, 1958 @ age 62). No dependency was added: FrankenNumPy's `fnp-*` crates / `ndarray` / `statrs` / `rslife` were considered (see review note) but the diagnostic needs only triangle aggregation, existing fixed-width parsing and the existing Rust accuracy checker.

**Inputs.** The user-supplied zips `/Users/macbookpro/Downloads/ESP.zip` and `USA.zip` matched the pinned SHA-256 values exactly (`27f6aad7…`, `48d2689b…`) and were extracted under gitignored `data/raw/hmd/`; raw WPP files are the same pinned downloads used in §8.2. For each country the same HMD Lexis cohort reference (signed-off identity, `a_x = 0.5`, same span) was compared against both diagonal variants driven by HMD's **own** published period `qx` from `STATS/bltper_1x1.txt` (the HMD period life table, which uses age-specific infant `a_x ≈ 0.31`, not uniform 0.5). As a cross-check, period `q(t,x) = D(t,x) / (E(t,x) + 0.5·D(t,x))` computed from the same Lexis triangles gives the same failing Spanish cohorts (single 1950/1951, adjacent 1950).

| Driver (period qx) | Country | `single_year` | `adjacent_average` |
| :--- | :--- | :--- | :--- |
| HMD published `bltper_1x1` | ESP | **FAIL** 71/73; max **0.797 pp** (1951 cohort @ age 9; 1950 cohort 0.677 pp @ age 1) | **FAIL** 72/73; max **0.892 pp** (1950 cohort @ age 38) |
| HMD published `bltper_1x1` | USA | **PASS** 74/74; max **0.315 pp** (1951 cohort @ age 70) | **PASS** 74/74; max **0.207 pp** (1958 cohort @ age 62) |
| UN WPP 2024 (gate run, §8.4) | ESP | **FAIL** 71/73; max 0.783 pp | **FAIL** 72/73; max 0.905 pp |
| UN WPP 2024 (gate run, §8.4) | USA | **FAIL** 73/74; max 0.521 pp | **PASS** 74/74; max 0.477 pp |

**Period-rate agreement (ESP, failing cohorts).** UN WPP and HMD period rates are nearly identical at the failing ages: `q(1950, 0)`: WPP `0.07451`, HMD `bltper` `0.07466`; `q(1950, 1)`: `0.01353` vs `0.01354`; `q(1950, 9)`: `0.00130` vs `0.00130`; `q(1951, 0)`: `0.07239` vs `0.07255`; `q(1951, 9)`: `0.00137` vs `0.00137`. The HMD cohort-specific infant probability `q_c(0) = 0.08143` (1950 cohort) / `0.06661` (1951 cohort) differs materially from every period value, so a diagonal built from period rates (HMD's or WPP's) cannot meet the pre-registered bar for those two Spanish cohorts. The USA difference is smaller and mixed: HMD period rates pass both variants, while WPP adds enough disagreement to push only `single_year` above 0.5 pp (0.521 pp).

**Implication for method revision.** For ESP the bottleneck is the period→cohort translation / cohort-specific early-life mortality (or the comparison rule/reference), not WPP source accuracy; for USA it is a mix of diagonal choice and WPP-vs-HMD period disagreement. A revised method must be pre-registered with the demographer before re-running against the same pinned files; no variant is adopted by this diagnostic.


### 8.7 Spike B — experimental WPP early-life cohort correction (2026-12-17, NOT adopted)

**Status:** experimental, pending demographer review; Gate S remains NO-GO and the 0.5 pp bar is unchanged. Full report: `docs/reviews/2026-12-17-spike-b-early-age-cohort-correction.md`; results JSON: `docs/validation/spike_b_hmd_{esp,usa}_results.json`.

**What was tested.** Five new WPP 2024 files were pinned in `sources.lock.json` (Demographic Indicators Medium for annual births; deaths and population exposure by single age, 1950–2023 and 2024–2100). Ages `q_c(0..=4)` were recomputed from WPP single-age deaths/exposure split between overlapping cohorts by birth-size shares (0.5/0.5 fallback where a pre-1950 neighbour birth is missing), `q_c(a)=D/(E+0.5D)`; ages `>=5` kept the baseline WPP life-table period diagonal. Command: `survivors-data hmd-early-age-diagnostic` (no new crate dependency).

**Results (same pinned HMD ESP/USA files, same span/reference/threshold):**

| Country | Variant | Gate S baseline (§8.4) | Spike B early correction |
| :--- | :--- | :--- | :--- |
| ESP | `single_year` | 71/73; max 0.783 pp (1950, 1951) | **72/73; max 0.784 pp (1950 @ age 5 only)** |
| ESP | `adjacent_average` | 72/73; max 0.905 pp (1950) | **72/73; max 0.790 pp (1950 @ age 38 only)** |
| USA | `single_year` | 73/74; max 0.521 pp (1950) | **73/74; max 0.526 pp (1950 @ age 73)** |
| USA | `adjacent_average` | **74/74; max 0.477 pp** | **73/74; max 0.503 pp (1950)** |

**Conclusion.** Spike B fixes the Spanish 1951 failure but leaves Spanish 1950 failing both variants (no-go unchanged) and makes USA `adjacent_average` fail. For ESP 1950, WPP-corrected `q_c(0)=0.07468` vs HMD Lexis reference `q_c(0)=0.08143`; because WPP and HMD period rates agree closely, no period-derived WPP split can reproduce HMD's cohort-specific 1950 value. The HMD ESP 1950 age-0 cohort exposure (`456,159` person-years) is ~13% below WPP-cohort accounting (~525,000); demographer review of the HMD cohort split/reference (or the HMD-direct/two-tier production route) is required before further method work. The prototype footer carries an experimental-implementation footnote in ES/PT/EN stating Spike B is under test and not applied to published figures.
