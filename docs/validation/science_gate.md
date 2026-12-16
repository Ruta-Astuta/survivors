# Science Gate — Pre-Registered Methods Draft & Status

> **STATUS: METHODS SIGNED OFF 2026-12-17 (see §7 answers); HMD ESP/USA reference run IN PROGRESS / pending results.**
> **HMD credentials were provided locally on 2026-12-17** (stored only in gitignored `.env`; never committed); Gate S Part 2 runs the real ESP/USA downloads and checks. Until results are recorded here, Gate S is not passed and bands remain provisional.
> No empirical band calibration has been performed or claimed; the displayed uncertainty bands
> are still the hand-set **provisional** constants, explicitly labelled "provisional" in the web
> UI. ADRs 0006 and 0007 are **open TODOs**, not decided.

**Date:** 2026-12-16
**Scope:** Task S (Science Gate) Part 1 — everything implementable without live HMD credentials.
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
| `hmd_reference.rs` | Implemented (synthetic-tested) | `hmd_reference_cohort` / `hmd_reference_cohorts` build cohort survival from typed HMD Lexis-triangle deaths/exposures; no `bltcoh_1x1` dependency. Covers every cohort from `min_birth_year` through `reference_year`; fails closed on missing/duplicate/invalid cells. Test: `hmd_reference_covers_every_cohort_from_min_birth_year` (synthetic 1950–1954 fixture). |
| `RateScenarios { low, mid, high }` scaffolding | Implemented (provisional, uncalibrated) | `compute_lexis_cohort_scenarios` computes each bound column from one complete rate schedule (`s_low` ← high-mortality schedule, `s_mid` ← mid, `s_high` ← low-mortality schedule) so losses/gaps along a column are internally consistent; validates equal lengths, `q ∈ [0,1]`, `low ≤ mid ≤ high`. Test: `scenario_bands_keep_losses_and_gaps_consistent`. **No empirical calibration or validated bands claimed.** |
| CO pack regenerated | Deterministic | `crates/survivors-web/packs/CO.json`, schema v2; test `pack_regeneration_is_deterministic_and_matches_committed_co_pack` rebuilds from the pinned WPP fixture and compares. UI shows provenance label and "provisional bands" disclaimer in ES/PT/EN. |
| Pre-1950 source dossier | Drafted | `data/curation/pre1950_sources.md` covers all 10 countries with source, licence, verified coverage, first supported birth year and verify-status. |
| Docs | This file | DRAFT methods below; blocked items in §4. ADRs 0006/0007 intentionally not created (no measured decision yet). |

Current verification: `cargo fmt --all -- --check`, `cargo clippy --workspace --all-targets -- -D warnings`,
`cargo nextest run --workspace` → **25 tests passed**.

---

## 2. Pre-registered methods (DRAFT — to be signed off BEFORE running)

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

## 4. Blocked / remaining Task S items (do not mark Gate S passed yet)

1. **HMD ESP/USA run (BLOCKED):** no HMD credentials/API account on this host (probe evidence in §6). Need to obtain HMD
   account/credentials, download ESP and USA Lexis-triangle deaths/exposures (CC BY 4.0), pin SHA-256
   in `sources.lock.json`, run `hmd_reference_cohorts` + `check_hmd_cohort_accuracy` for every cohort
   from the declared `min_birth_year`, record residuals by age band/era and pass/fail here.
2. **Demographer sign-off (BLOCKED):** review and sign §2.1–2.5 (especially HMD reference `a_x`/triangle
   convention, comparison age span, band-calibration statistics, splice slope, intercensal/Admin-1
   method). Advisor name/date: _pending_.
3. **ADR 0006 diagonal choice (TODO):** compute both diagonal variants (`q(k,c+k)` vs adjacent-year
   average `½(q(k,c+k)+q(k,c+k+1))`) against the HMD ESP/USA reference and record the measured choice.
   Not decided — no HMD data yet.
4. **ADR 0007 pack format (TODO):** measure today's per-cell S pack against a rate-matrix pack
   (rates per 100,000 or log scale + scenario matrices + run-length provenance, curves computed
   client-side in `survivors-core`) before deciding. Not measured/decided in Part 1.
5. **Empirical bands (TODO, BLOCKED):** calibrate WPP-vs-HMD residuals, derive `RateScenarios` from
   calibration output, remove `provisional_base_half_width` and the projection surcharge from ingest
   code; keep "provisional" labels until then. Also align prototype band method with Rust core
   (main tree / prototype not edited in this worktree).
6. **Splices/anchors (TODO):** check Colombia 1944–1955 infant-mortality slope against LAMBdA; move
   all pre-1950 anchors into `sources.lock.json` with citations; source or drop uncited 1935 anchor;
   write/verify HMD→WPP and national→regional splice handling end-to-end when HMD ingest lands.
7. **Pre-1950 coverage gaps (BLOCKED on sources):** BR/MX/AR 1926–1949, CO 1926–1934, US 1926–1932,
   JP 1926–1946; verify LAMBdA/HLD licences and redistribution before committing real slices (see
   `data/curation/pre1950_sources.md`).
8. **`validation.json` `science_gate` section (TODO):** emit once §2 runs are available.
9. **Task 2 fixture licensing rule (applies next):** commit real slices only from HMD, WPP, Natural
   Earth and Wikidata; synthetic fixtures in real schema for IPUMS, LAMBdA, ACLED and EM-DAT; drop
   `WireTwinServer`; CI never touches the network.
10. **No-go rule:** if ESP or USA miss the bar under both diagonal variants, stop and revise the
    method before Task 2; do not widen tolerance after seeing results.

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
