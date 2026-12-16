# Spike B — Experimental cohort-specific early-life correction (2026-12-17)

**Status: EXPERIMENTAL / PENDING DEMOGRAPHER REVIEW.** Not used by production packing, the prototype figures, or Gate S. Gate S remains **NO-GO**; the `<= 0.5 pp` bar was not changed.

## Question

§8.6 showed that driving the diagonal variants with HMD's own period rates still fails Spanish cohorts 1950/1951, so the ESP blocker is period→cohort (and the cohort reference), not WPP period-rate quality. Spike B asks: can a cohort-specific correction for early ages `q_c(0..=4)` built from WPP births, single-age deaths and exposure close the ESP gap against the HMD Lexis cohort reference?

## Method (experimental)

- **New pinned WPP 2024 sources** added to `sources.lock.json` (all fetched 2026-12-17):
  - `WPP2024_Demographic_Indicators_Medium.csv.gz` (annual `Births`, converted from thousands to persons)
  - `WPP2024_DeathsBySingleAgeSex_Medium_1950-2023.csv.gz` and `..._2024-2100.csv.gz` (`DeathTotal`, ages 0–4 only)
  - `WPP2024_PopulationExposureBySingleAgeSex_Medium_1950-2023.csv.gz` and `..._2024-2100.csv.gz` (`PopTotal`, ages 0–4 only)
- **Cohort split:** each WPP period cell `(year, age)` is split between the two overlapping cohorts `year-age` (young) and `year-age-1` (old) in proportion to their birth sizes; where a pre-1950 neighbour birth is unavailable (e.g. 1949 for the 1950 cell), the fallback is 0.5/0.5. Cohort deaths/exposure at age `a` sum the young part of `(c+a, a)` and the old part of `(c+a+1, a)`; `q_c(a) = D / (E + 0.5·D)` for `a=0..=4`.
- **Later ages & reference:** ages `>= 5` keep the baseline WPP 2024 complete life-table period `qx` under `single_year` or `adjacent_average`; the HMD Lexis-triangle cohort reference, declared span `0..=min(90, L_hmd-c-1, reference_year-c)` and `<= 0.5 pp` threshold are exactly the Gate S ones. Diagnostic vintage is capped at `L_hmd` so no WPP projections are needed.
- **Reproducible Rust command** (`survivors-data hmd-early-age-diagnostic`; no new crate dependency):

```bash
cargo build --release -p survivors-data
./target/release/survivors-data hmd-early-age-diagnostic ES \
  data/raw/hmd/ESP/STATS/Deaths_lexis.txt \
  data/raw/hmd/ESP/STATS/Exposures_lexis.txt sources.lock.json \
  data/raw/wpp/WPP2024_DeathsBySingleAgeSex_Medium_1950-2023.csv.gz \
  data/raw/wpp/WPP2024_DeathsBySingleAgeSex_Medium_2024-2100.csv.gz \
  data/raw/wpp/WPP2024_PopulationExposureBySingleAgeSex_Medium_1950-2023.csv.gz \
  data/raw/wpp/WPP2024_PopulationExposureBySingleAgeSex_Medium_2024-2100.csv.gz \
  data/raw/wpp/WPP2024_Demographic_Indicators_Medium.csv.gz \
  data/raw/wpp/WPP2024_Life_Table_Complete_Medium_Both_1950-2023.csv.gz \
  data/raw/wpp/WPP2024_Life_Table_Complete_Medium_Both_2024-2100.csv.gz
```

(Use `US` and `data/raw/hmd/USA/...` for the USA run; output JSON includes `"status":"experimental_pending_demographer_review"`.)

## Results (same pinned HMD files; full JSON in `docs/validation/spike_b_hmd_{esp,usa}_results.json`)

| Country | Run | Variant | Passing | Max abs error | Failing cohorts |
| :--- | :--- | :--- | ---: | :--- | :--- |
| ESP | Gate S baseline | `single_year` | 71/73 | 0.783 pp (1951 @ age 9) | 1950, 1951 |
| ESP | Gate S baseline | `adjacent_average` | 72/73 | 0.905 pp (1950 @ age 38) | 1950 |
| **ESP** | **Spike B early correction** | **`single_year`** | **72/73** | **0.784 pp (1950 @ age 5)** | **1950 only** (1951 now passes) |
| **ESP** | **Spike B early correction** | **`adjacent_average`** | **72/73** | **0.790 pp (1950 @ age 38)** | **1950 only** |
| USA | Gate S baseline | `single_year` | 73/74 | 0.521 pp (1950 @ age 73) | 1950 |
| USA | Gate S baseline | `adjacent_average` | **74/74** | 0.477 pp | none |
| **USA** | **Spike B early correction** | **`single_year`** | **73/74** | **0.526 pp (1950 @ age 73)** | **1950 only** |
| **USA** | **Spike B early correction** | **`adjacent_average`** | **73/74** | **0.503 pp (1950 @ age 73)** | **1950 only** (previously passing) |

**Outcome: Spike B does NOT unblock Gate S.** It fixes the Spanish 1951 cohort failure and lowers ESP 1950 `adjacent_average` from 0.905 to 0.790 pp, but Spanish 1950 still misses `<= 0.5 pp` under both variants; USA `adjacent_average` regresses from passing to failing (0.503 pp).

## Why it still fails

For the Spanish 1950 cohort the WPP births-weighted early correction gives `q_c(0) = 0.07468`, versus the HMD Lexis-triangle reference `q_c(0) = 0.08143` (≈ 0.68 pp gap at age 1, accumulating to 0.784 pp by age 5). WPP period rates and HMD period rates agree closely (0.07451 vs 0.07466), so no split of WPP period deaths/exposure can reproduce the HMD cohort-specific 1950 value: the difference lies in the HMD Lexis cohort split/reference itself (HMD age-0 cohort exposure `456,159` person-years for Spain 1950 versus roughly 525,000 implied by WPP births/exposure accounting). This needs demographer review before any further WPP-only method iteration.

## Recommendation

1. Do **not** adopt Spike B into production; keep the prototype footnote stating it is experimental and pending review.
2. Ask the demographer to review the HMD ESP 1950/1951 Lexis-triangle cohort exposure/reference (especially why the 1950 cohort age-0 exposure is ~13% below WPP-cohort accounting while period rates match WPP) and decide whether the reference itself needs a pre-registered correction.
3. In parallel evaluate the two-tier production route (HMD cohort-specific rates where HMD coverage exists; WPP period diagonal with explicit provisional labelling elsewhere) or a pre-registered gate revision separating data agreement from cohort-approximation error.
