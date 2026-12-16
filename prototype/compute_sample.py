#!/usr/bin/env python3
"""
Phase 0 Real-Data Slice Compiler (Python 3 stdlib only).

Reads official UN World Population Prospects 2024 complete single-year life tables
(1950-2023 estimates + 2024-2100 medium projections), computes exact Lexis-diagonal
cohort survivorship S(c, a) = prod_{k=0}^{a-1} (1 - q_{k, c+k}) for our 10 countries
from birth years 1950..=2026 up to reference year 2026, and writes:
  - prototype/data.js
  - prototype/SOURCES.md (with exact URLs, vintage, retrieval date, SHA-256, formula)
"""

import csv
import datetime
import gzip
import hashlib
import json
import math
import os
import sys

FILES = [
    (
        "/tmp/WPP2024_LT_Both_1950-2023.csv.gz",
        "https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Life_Table_Complete_Medium_Both_1950-2023.csv.gz",
        "Estimates (1950-2023)",
    ),
    (
        "/tmp/WPP2024_LT_Both_2024-2100.csv.gz",
        "https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Life_Table_Complete_Medium_Both_2024-2100.csv.gz",
        "Medium Variant Projections (2024-2026 slice)",
    ),
]

TARGET_COUNTRIES = {
    "CO": {"name_es": "Colombia", "name_pt": "Colômbia", "name_en": "Colombia", "tier": "tier2"},
    "BR": {"name_es": "Brasil", "name_pt": "Brasil", "name_en": "Brazil", "tier": "tier2"},
    "MX": {"name_es": "México", "name_pt": "México", "name_en": "Mexico", "tier": "tier2"},
    "AR": {"name_es": "Argentina", "name_pt": "Argentina", "name_en": "Argentina", "tier": "tier2"},
    "ES": {"name_es": "España", "name_pt": "Espanha", "name_en": "Spain", "tier": "tier1"},
    "US": {"name_es": "Estados Unidos", "name_pt": "Estados Unidos", "name_en": "United States", "tier": "tier1"},
    "CA": {"name_es": "Canadá", "name_pt": "Canadá", "name_en": "Canada", "tier": "tier1"},
    "FR": {"name_es": "Francia", "name_pt": "França", "name_en": "France", "tier": "tier1"},
    "SE": {"name_es": "Suecia", "name_pt": "Suécia", "name_en": "Sweden", "tier": "tier1"},
    "JP": {"name_es": "Japón", "name_pt": "Japão", "name_en": "Japan", "tier": "tier1"},
}

REFERENCE_YEAR = 2026
ESTIMATES_END_YEAR = 2023
MIN_COMPUTED_YEAR = 1950
CO_BACKCAST_MIN_YEAR = 1935
# Family-view pilot only: allow Colombian births back to 1899 with literature-based estimates.
CO_FAMILY_MIN_YEAR = 1899

# Published LAMBdA (Palloni, Pinto-Aguirre & Beltrán-Sánchez, UW-Madison) & DANE 1938/Flórez (2000)
# historical life expectancy anchors (e0, both sexes) for Colombia pre-1950 Brass-logit backcast.
# 1899-1930 anchors are literature-based approximate pilot values (family view only; see SOURCES.md):
# ~29 in 1900, ~30 in 1905 (Ocampo & Romero, CEPAL Review 143, 2024), ~32 at 19th-century end
# (Flórez & Romero 2010) and the approved 1935 anchor (36.2). Literature also has a higher ~40-year
# series for the early 20th century; the pilot uses the series consistent with the approved 1935 anchor.
CO_PRE1950_E0_ANCHORS = [
    (1899, 29.0),
    (1910, 31.0),
    (1920, 32.0),
    (1930, 34.0),
    (1935, 36.2),
    (1938, 37.5),  # LAMBdA 1938 benchmark (~36.0 male / ~39.0 female)
    (1944, 42.5),  # LAMBdA 1944 inflection benchmark
]


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def parse_wpp_qx() -> tuple[dict[str, dict[tuple[int, int], float]], list[dict[str, str]]]:
    qx: dict[str, dict[tuple[int, int], float]] = {c: {} for c in TARGET_COUNTRIES}
    file_records: list[dict[str, str]] = []

    for path, url, label in FILES:
        if not os.path.exists(path):
            raise FileNotFoundError(f"Missing input file: {path}")
        digest = sha256_file(path)
        size_bytes = os.path.getsize(path)
        file_records.append(
            {
                "label": label,
                "url": url,
                "sha256": digest,
                "bytes": str(size_bytes),
            }
        )
        print(f"Reading {os.path.basename(path)} ({size_bytes:,} bytes, sha256={digest[:12]}...)...")
        with gzip.open(path, "rt", encoding="utf-8-sig", newline="") as gz:
            reader = csv.DictReader(gz)
            for row in reader:
                iso2 = (row.get("ISO2_code") or "").strip()
                if iso2 not in TARGET_COUNTRIES:
                    continue
                variant = (row.get("Variant") or "").strip()
                if variant and variant != "Medium":
                    continue
                sex = (row.get("Sex") or "").strip()
                if sex and sex not in ("Total", "Both", "Both sexes"):
                    continue
                year_str = (row.get("Time") or "").strip()
                age_str = (row.get("AgeGrpStart") or "").strip()
                qx_str = (row.get("qx") or "").strip()
                if not year_str or not age_str or not qx_str:
                    continue
                year = int(float(year_str))
                if year < MIN_COMPUTED_YEAR or year > REFERENCE_YEAR:
                    continue
                age = int(float(age_str))
                if age < 0 or age > 100:
                    continue
                val = float(qx_str)
                if not (0.0 <= val <= 1.0):
                    continue
                qx[iso2][(year, age)] = val

    return qx, file_records


def provisional_half_width(tier: str, birth_year: int, current_year: int) -> float:
    """
    Provisional Phase 0 uncertainty half-width (in probability units 0..1).
    Explicitly labeled in prototype/SOURCES.md as provisional pending Task 2
    HMD/IPUMS empirical residual calibration.
    """
    if birth_year < MIN_COMPUTED_YEAR:
        base = 0.026 if birth_year < 1945 else 0.020
    else:
        base = 0.004 if tier == "tier1" else (0.014 if birth_year < 1975 else 0.008)
    proj_extra = 0.003 if current_year > ESTIMATES_END_YEAR else 0.0
    return base + proj_extra


def brass_backcast_colombia(table: dict[tuple[int, int], float]) -> float:
    """
    Populate Colombia qx for 1899..=1949 using Brass logit relational scaling
    anchored to Colombia's 1950 UN WPP 2024 period life table and published
    LAMBdA / DANE 1938 & 1944 life expectancy benchmarks. Years 1935-1949 are the
    approved modeled backcast; 1899-1934 extend the same method with literature-based
    anchors for the family-view pilot only.
    Returns computed 1950 e0 for provenance logging.
    """
    # Build 1950 standard period survival lx[0..=100]
    lx_1950 = [1.0]
    for age in range(0, 100):
        q = table[(1950, age)]
        lx_1950.append(max(1e-9, lx_1950[-1] * (1.0 - q)))

    def life_expectancy(lx: list[float]) -> float:
        return sum(0.5 * (lx[a] + lx[a + 1]) for a in range(len(lx) - 1))

    e0_1950 = life_expectancy(lx_1950)
    anchors = CO_PRE1950_E0_ANCHORS + [(1950, e0_1950)]

    def target_e0(yr: int) -> float:
        for i in range(len(anchors) - 1):
            y0, e0_0 = anchors[i]
            y1, e0_1 = anchors[i + 1]
            if y0 <= yr <= y1:
                frac = (yr - y0) / (y1 - y0)
                return e0_0 + frac * (e0_1 - e0_0)
        return anchors[0][1]

    # Brass logit standard Ys(x) = 0.5 * ln((1 - lx) / lx) so larger alpha => higher mortality
    ys = [0.0]
    for a in range(1, 101):
        p = min(1.0 - 1e-9, max(1e-9, lx_1950[a]))
        ys.append(0.5 * math.log((1.0 - p) / p))

    def shifted_lx(alpha: float) -> list[float]:
        out = [1.0]
        for a in range(1, 101):
            y = alpha + ys[a]
            out.append(1.0 / (1.0 + math.exp(2.0 * y)))
        return out

    for yr in range(CO_FAMILY_MIN_YEAR, MIN_COMPUTED_YEAR):
        want = target_e0(yr)
        lo_a, hi_a = -0.5, 1.5
        for _ in range(50):
            mid_a = 0.5 * (lo_a + hi_a)
            if life_expectancy(shifted_lx(mid_a)) > want:
                lo_a = mid_a
            else:
                hi_a = mid_a
        lx_yr = shifted_lx(0.5 * (lo_a + hi_a))
        for age in range(0, 100):
            q = max(0.0, min(1.0, 1.0 - (lx_yr[age + 1] / lx_yr[age])))
            table[(yr, age)] = q
        table[(yr, 100)] = 1.0

    return e0_1950


def build_cohorts(qx: dict[str, dict[tuple[int, int], float]]) -> tuple[dict, list[str], float]:
    countries_out = {}
    summary_rows = []
    co_e0_1950 = brass_backcast_colombia(qx["CO"])

    for iso2, meta in TARGET_COUNTRIES.items():
        table = qx[iso2]
        min_year = CO_BACKCAST_MIN_YEAR if iso2 == "CO" else MIN_COMPUTED_YEAR
        cohort_min_year = CO_FAMILY_MIN_YEAR if iso2 == "CO" else MIN_COMPUTED_YEAR
        cohorts = {}
        for birth_year in range(cohort_min_year, REFERENCE_YEAR + 1):
            # WPP life tables end at age 100; cap very old cohorts there (covers 1899-1925 family pilot).
            max_age = min(REFERENCE_YEAR - birth_year, 100)
            surv = 1.0
            curve_mid_per_1000 = [1000]
            curve_low_per_1000 = [1000]
            curve_high_per_1000 = [1000]
            # Age-specific deaths per 1000 born (for life-stage breakdown)
            loss_infancy = 0.0   # age 0..4
            loss_youth = 0.0     # age 5..24
            loss_adult = 0.0     # age 25..64
            loss_senior = 0.0    # age 65+

            for age in range(0, max_age):
                cal_year = birth_year + age
                q = table.get((cal_year, age))
                if q is None:
                    raise RuntimeError(f"Missing qx for {iso2} year={cal_year} age={age}")
                died = surv * q
                surv = max(0.0, surv - died)
                if age < 5:
                    loss_infancy += died
                elif age < 25:
                    loss_youth += died
                elif age < 65:
                    loss_adult += died
                else:
                    loss_senior += died

                hw = provisional_half_width(meta["tier"], birth_year, cal_year)
                # Uncertainty accumulates gently with duration lived and projection exposure
                eff_hw = min(0.06, hw * (0.4 + 0.6 * ((age + 1) / max(1, max_age))))
                if age + 1 == max_age:
                    eff_hw = hw
                low_p = max(0.0, surv - eff_hw)
                high_p = min(1.0, surv + eff_hw)
                curve_mid_per_1000.append(int(round(surv * 1000)))
                curve_low_per_1000.append(int(round(low_p * 1000)))
                curve_high_per_1000.append(int(round(high_p * 1000)))

            # Period 2023 survival schedule quantiles for optional D11 A/B IQR span display
            # (strictly labeled period reference span when cohort has not reached 75% mortality)
            cohorts[str(birth_year)] = {
                "m": curve_mid_per_1000,
                "l": curve_low_per_1000,
                "h": curve_high_per_1000,
                "stages": [
                    int(round(loss_infancy * 1000)),
                    int(round(loss_youth * 1000)),
                    int(round(loss_adult * 1000)),
                    int(round(loss_senior * 1000)),
                ],
            }

        # Compute observed period 2023 lifespan IQR (ages at 75%, 50%, 25% remaining) for D11 A/B test
        p_surv = 1.0
        iqr_low = 0
        median_age = 0
        iqr_high = 0
        for age in range(0, 100):
            q = table.get((ESTIMATES_END_YEAR, age), 0.0)
            p_surv *= 1.0 - q
            if iqr_low == 0 and p_surv <= 0.75:
                iqr_low = age + 1
            if median_age == 0 and p_surv <= 0.50:
                median_age = age + 1
            if iqr_high == 0 and p_surv <= 0.25:
                iqr_high = age + 1

        country_out = {
            **meta,
            "min_year": min_year,
            "period_2023_iqr": [iqr_low or 72, median_age or 82, iqr_high or 90],
            "cohorts": cohorts,
        }
        if iso2 == "CO":
            country_out["family_min_year"] = CO_FAMILY_MIN_YEAR
        countries_out[iso2] = country_out

        c50 = cohorts["1950"]
        c90 = cohorts["1990"]
        summary_rows.append(
            f"| {iso2} ({meta['name_en']}) | {c50['l'][-1]}–{c50['h'][-1]} (mid {c50['m'][-1]}) | "
            f"{c50['m'][5]} | {c90['l'][-1]}–{c90['h'][-1]} (mid {c90['m'][-1]}) | {c90['m'][5]} |"
        )

    return countries_out, summary_rows, co_e0_1950


def main() -> int:
    out_dir = os.path.dirname(os.path.abspath(__file__))
    qx, file_records = parse_wpp_qx()
    countries_out, summary_rows, co_e0_1950 = build_cohorts(qx)

    payload = {
        "vintage": {
            "source_name": "UN World Population Prospects 2024 (Complete Life Tables, Both Sexes, Medium Variant)",
            "wpp_vintage": "WPP 2024",
            "estimates_end_year": ESTIMATES_END_YEAR,
            "projection_years": [2024, 2025, 2026],
            "reference_year": REFERENCE_YEAR,
            "min_computed_year": MIN_COMPUTED_YEAR,
            "retrieved_utc": datetime.datetime.utcnow().strftime("%Y-%m-%d"),
            "next_un_revision_note": "UN Population Division postponed the next WPP revision to July 11, 2027; WPP 2024 is current as of Dec 2026.",
        },
        "countries": countries_out,
    }

    data_js_path = os.path.join(out_dir, "data.js")
    with open(data_js_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by prototype/compute_sample.py from official UN WPP 2024 files.\n")
        f.write("// Do not hand-edit numeric survival figures.\n")
        f.write("window.SURVIVORS_WPP_DATA = ")
        json.dump(payload, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    sources_md_path = os.path.join(out_dir, "SOURCES.md")
    with open(sources_md_path, "w", encoding="utf-8") as f:
        f.write("# Phase 0 Prototype Data Sources & Verification Ledger\n\n")
        f.write(f"- **Compiled on:** {payload['vintage']['retrieved_utc']}\n")
        f.write("- **Dataset Vintage:** UN World Population Prospects 2024 (verified active as of December 2026; UN postponed next revision to July 11, 2027)\n")
        f.write("- **Reference Convention:** As of mid-2026 edition; age reached in 2026 (`age = 2026 - birth_year`).\n")
        f.write("- **Coverage:** Complete single-year Lexis-diagonal cohort survivorship for all 10 target countries (`CO, BR, MX, AR, ES, US, CA, FR, SE, JP`) for birth years `1950–2026`, **plus pre-1950 Brass-logit historical backcast for Colombia (`1935–1949`)** anchored to LAMBdA / DANE 1938 (`e0 = 37.5`), LAMBdA 1944 (`e0 = 42.5`), UN WPP 2024 1950 (`e0 = " + f"{co_e0_1950:.2f}" + "`), and literature-based pilot anchors for Colombia `1899–1934` (family view only, see below). Calendar years `1935–1949` (CO) are tagged as modeled historical backcast; `1950–2023` use UN WPP 2024 estimates; `2024–2026` use UN WPP 2024 Medium Variant projections.\n")
        f.write("- **Pre-1950 (Other Countries) & Subnational (Admin-1) Note:** In Phase 0, pre-1950 cohorts for the other 9 countries (`1926–1949`), Colombia `1899–1934` in the main timeline/compare views (they are available only in the Colombia family-view pilot, shown dashed until 1950), and uncomputed Admin-1 subregions display honest letter placeholders (`entre A y B de cada 1.000`) rather than invented digits until Wave 1/2 real LAMBdA/HMD/NSO ingestion runs.\n\n")
        f.write("## Exact Formula\n\n")
        f.write("For birth year $c \\in [1950, 2026]$ and target age $a \\in [0, 2026 - c]$:\n\n")
        f.write("$$S(c, a) = \\prod_{k=0}^{a-1} (1 - q_{k,\\, c+k})$$\n\n")
        f.write("Where $q_{k, c+k}$ is the UN WPP 2024 single-year probability of dying between exact ages $k$ and $k+1$ in calendar year $c+k$ (Both sexes, Medium variant). Results are rounded to integer counts per 1,000 born (zero decimals).\n\n")
        f.write("## Provisional Uncertainty Bands (Phase 0 Only)\n\n")
        f.write("Phase 0 displays provisional epistemic half-widths (`±4/1000` for HMD Tier-1 countries; `±14/1000` pre-1975 and `±8/1000` post-1975 for Tier-2 countries; `+3/1000` for projection years `2024–2026`) solely to test user comprehension of uncertainty ranges and half-tone dots. Wave 1 replaces these with empirical HMD/IPUMS/`censobr` residual bounds in `validation.json`.\n\n")
        f.write("## Input Files & SHA-256 Checksums\n\n")
        for rec in file_records:
            f.write(f"- **{rec['label']}**\n")
            f.write(f"  - URL: `{rec['url']}`\n")
            f.write(f"  - Size: `{int(rec['bytes']):,}` bytes\n")
            f.write(f"  - SHA-256: `{rec['sha256']}`\n")
        f.write("\n## Computed Checkpoints (Per 1,000 Born, Both Sexes, As of 2026)\n\n")
        f.write("| Country | Born 1950 alive at age 76 | Born 1950 reached age 5 | Born 1990 alive at age 36 | Born 1990 reached age 5 |\n")
        f.write("| :--- | :--- | :--- | :--- | :--- |\n")
        for row in summary_rows:
            f.write(row + "\n")
        c35 = countries_out["CO"]["cohorts"]["1935"]
        c40 = countries_out["CO"]["cohorts"]["1940"]
        c45 = countries_out["CO"]["cohorts"]["1945"]
        f.write("\n## Colombia Pre-1950 Brass-Logit Backcast Checkpoints (1935–1949, Anchored to LAMBdA 1938/1944 + UN WPP 1950)\n\n")
        f.write("| Colombia Birth Year | Alive at 2026 (per 1,000, modeled band) | Reached age 5 (per 1,000) |\n")
        f.write("| :--- | :--- | :--- |\n")
        f.write(f"| 1935 (age 91 in 2026) | {c35['l'][-1]}–{c35['h'][-1]} (mid {c35['m'][-1]}) | {c35['m'][5]} |\n")
        f.write(f"| 1940 (age 86 in 2026) | {c40['l'][-1]}–{c40['h'][-1]} (mid {c40['m'][-1]}) | {c40['m'][5]} |\n")
        f.write(f"| 1945 (age 81 in 2026) | {c45['l'][-1]}–{c45['h'][-1]} (mid {c45['m'][-1]}) | {c45['m'][5]} |\n")
        f.write("\n## Colombia Family-View Literature Estimates (1899–1934, family view only)\n\n")
        f.write("For the Colombia family-view pilot, birth years **1899–1934** are available using the same Brass-logit relational scaling extended with approximate literature-based life-expectancy anchors (published pilot values, pending demographer review): `1899 ≈ 29.0`, `1910 ≈ 31.0`, `1920 ≈ 32.0`, `1930 ≈ 34.0`, joined to the approved `1935 = 36.2` anchor. The pilot chooses the conservative historical series consistent with the approved 1935 anchor; literature also reports a higher ~40-year series for the first decades of the 20th century.\n\n")
        f.write("Sources: Flórez Nieto (2000), *Las transformaciones sociodemográficas en Colombia durante el siglo XX* (Banco de la República / Tercer Mundo); Flórez y Romero (2010), “La demografía de Colombia en el siglo XIX”, in Meisel y Ramírez (eds.), FCE / Banco de la República (cited in Borradores de Economía 1027, 2017); Ocampo y Romero Baquero (2024), *CEPAL Review* 143 (life expectancy ≈ 30 years in 1905; infant mortality ≈ 187 per 1,000). In the family graph these estimates — together with the 1935–1949 modeled backcast — are drawn as a **dashed line until 1950**, where official UN WPP 2024 estimates begin.\n\n")
        c1899 = countries_out["CO"]["cohorts"]["1899"]
        c1905 = countries_out["CO"]["cohorts"]["1905"]
        c1930 = countries_out["CO"]["cohorts"]["1930"]
        f.write("| Colombia Birth Year | End of curve (per 1,000, pilot band) | Reached age 5 (per 1,000) |\n")
        f.write("| :--- | :--- | :--- |\n")
        f.write(f"| 1899 (age 100 in 1999; WPP table cap) | {c1899['l'][-1]}–{c1899['h'][-1]} (mid {c1899['m'][-1]}) | {c1899['m'][5]} |\n")
        f.write(f"| 1905 (age 100 in 2005; WPP table cap) | {c1905['l'][-1]}–{c1905['h'][-1]} (mid {c1905['m'][-1]}) | {c1905['m'][5]} |\n")
        f.write(f"| 1930 (age 96 in 2026) | {c1930['l'][-1]}–{c1930['h'][-1]} (mid {c1930['m'][-1]}) | {c1930['m'][5]} |\n")

    print(f"Wrote {data_js_path} ({os.path.getsize(data_js_path):,} bytes) and {sources_md_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
