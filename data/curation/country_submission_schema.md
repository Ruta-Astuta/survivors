# Non-Programmer Country & Region CSV Submission Schema

Demographers, researchers, and civic volunteers can submit a new country or Admin-1 subnational life table using **plain CSV + a short YAML metadata file** — no Rust programming required.

## Required Files (place in `data/curation/submissions/<iso2>/` or attach to a GitHub Issue)

### 1. `mortality.csv` (UTF-8, comma-separated, header required)

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `iso2` | string | ISO 3166-1 alpha-2 uppercase (e.g., `PE`, `CL`, `CO`) |
| `admin1_code` | string | ISO 3166-2 code (e.g., `CO-ANT`) or `NATIONAL` |
| `year` | integer | Calendar year (`1926..=2026`) |
| `age` | integer | Exact single-year age (`0..=100`) |
| `sex` | string | `all`, `female`, or `male` |
| `qx` | float | Probability of dying between age `x` and `x+1`, strictly `0.0 <= qx <= 1.0` |
| `geography` | string | `national`, `regional_direct`, or `regional_scaled` (national curves must never be labelled regional) |
| `data_status` | string | `registered`, `model_estimate`, `backcast`, or `projection` (weakest status along cohort history up to each displayed age) |
| `births_b_c` | integer (optional) | Annual births in `year` (required only for `age == 0` rows if known) |
| `birth_data_reliable` | boolean | `true` ONLY when official vital-registration completeness `>= 95%`; otherwise `false` |

### 2. `source.yml` (Provenance & License Metadata)
```yaml
iso2: PE
country_name_es: Perú
country_name_pt: Peru
country_name_en: Peru
vintage: "INEI Tablas de Mortalidad 2024"
retrieved_date: "2026-12-16"
source_urls:
  - "https://example.gob.pe/tablas-mortalidad"
input_sha256:
  - file: "inei_qx.csv"
    sha256: "<64-hex-sha256>"
license: "Official open government statistics (attribution required)"
redistribution_allowed: true
boundary_harmonization_notes: []
contributor_name: "Your Name (optional)"
```

## Automated Checks Run on Every Submission (`verify-pack`)
1. Cohort survivorship $S(c, a)$ is strictly monotonic (`S[a+1] <= S[a]`) and bounded in `[0, 1]`.
2. `birth_data_reliable == true` passes regional birth-share sanity checks (`0.001..=0.65` of national births).
3. Validation residual clears our pre-registered thresholds (`<= 0.5 pp` for HMD countries; `<= 2.5 pp` national / `<= 3.0 pp` Admin-1 intercensal check).
