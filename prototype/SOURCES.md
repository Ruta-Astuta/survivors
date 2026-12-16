# Phase 0 Prototype Data Sources & Verification Ledger

- **Compiled on:** 2026-12-16
- **Dataset Vintage:** UN World Population Prospects 2024 (verified active as of December 2026; UN postponed next revision to July 11, 2027)
- **Reference Convention:** As of mid-2026 edition; age reached in 2026 (`age = 2026 - birth_year`).
- **Coverage:** Complete single-year Lexis-diagonal cohort survivorship for all 10 target countries (`CO, BR, MX, AR, ES, US, CA, FR, SE, JP`) for birth years `1950–2026`, **plus pre-1950 Brass-logit historical backcast for Colombia (`1935–1949`)** anchored to LAMBdA / DANE 1938 (`e0 = 37.5`), LAMBdA 1944 (`e0 = 42.5`), UN WPP 2024 1950 (`e0 = 48.31`), and literature-based pilot anchors for Colombia `1899–1934` (family view only, see below). Calendar years `1935–1949` (CO) are tagged as modeled historical backcast; `1950–2023` use UN WPP 2024 estimates; `2024–2026` use UN WPP 2024 Medium Variant projections.
- **Pre-1950 (Other Countries) & Subnational (Admin-1) Note:** In Phase 0, pre-1950 cohorts for the other 9 countries (`1926–1949`), Colombia `1899–1934` in the main timeline/compare views (they are available only in the Colombia family-view pilot, shown dashed until 1950), and uncomputed Admin-1 subregions display honest letter placeholders (`entre A y B de cada 1.000`) rather than invented digits until Wave 1/2 real LAMBdA/HMD/NSO ingestion runs.

## Exact Formula

For birth year $c \in [1950, 2026]$ and target age $a \in [0, 2026 - c]$:

$$S(c, a) = \prod_{k=0}^{a-1} (1 - q_{k,\, c+k})$$

Where $q_{k, c+k}$ is the UN WPP 2024 single-year probability of dying between exact ages $k$ and $k+1$ in calendar year $c+k$ (Both sexes, Medium variant). Results are rounded to integer counts per 1,000 born (zero decimals).

## Provisional Uncertainty Bands (Phase 0 Only)

Phase 0 displays provisional epistemic half-widths (`±4/1000` for HMD Tier-1 countries; `±14/1000` pre-1975 and `±8/1000` post-1975 for Tier-2 countries; `+3/1000` for projection years `2024–2026`) solely to test user comprehension of uncertainty ranges and half-tone dots. Wave 1 replaces these with empirical HMD/IPUMS/`censobr` residual bounds in `validation.json`.

## Input Files & SHA-256 Checksums

- **Estimates (1950-2023)**
  - URL: `https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Life_Table_Complete_Medium_Both_1950-2023.csv.gz`
  - Size: `200,036,668` bytes
  - SHA-256: `7ad8748f4dec567dcfd74fb7161a369e09f6501489c49bce1cd0572c16484058`
- **Medium Variant Projections (2024-2026 slice)**
  - URL: `https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Life_Table_Complete_Medium_Both_2024-2100.csv.gz`
  - Size: `203,785,578` bytes
  - SHA-256: `ca2977c727b77a27548673d82cf065fe10e87162a3e31af5eaa811ea507ce390`

## Computed Checkpoints (Per 1,000 Born, Both Sexes, As of 2026)

| Country | Born 1950 alive at age 76 | Born 1950 reached age 5 | Born 1990 alive at age 36 | Born 1990 reached age 5 |
| :--- | :--- | :--- | :--- | :--- |
| CO (Colombia) | 476–510 (mid 493) | 813 | 919–941 (mid 930) | 965 |
| BR (Brazil) | 425–459 (mid 442) | 789 | 892–914 (mid 903) | 939 |
| MX (Mexico) | 393–427 (mid 410) | 764 | 910–932 (mid 921) | 956 |
| AR (Argentina) | 520–554 (mid 537) | 913 | 937–959 (mid 948) | 971 |
| ES (Spain) | 676–690 (mid 683) | 904 | 976–990 (mid 983) | 991 |
| US (United States) | 639–653 (mid 646) | 963 | 957–971 (mid 964) | 988 |
| CA (Canada) | 700–714 (mid 707) | 952 | 970–984 (mid 977) | 992 |
| FR (France) | 683–697 (mid 690) | 940 | 973–987 (mid 980) | 991 |
| SE (Sweden) | 733–747 (mid 740) | 975 | 975–989 (mid 982) | 993 |
| JP (Japan) | 702–716 (mid 709) | 917 | 978–992 (mid 985) | 994 |

## Colombia Pre-1950 Brass-Logit Backcast Checkpoints (1935–1949, Anchored to LAMBdA 1938/1944 + UN WPP 1950)

| Colombia Birth Year | Alive at 2026 (per 1,000, modeled band) | Reached age 5 (per 1,000) |
| :--- | :--- | :--- |
| 1935 (age 91 in 2026) | 34–92 (mid 63) | 677 |
| 1940 (age 86 in 2026) | 150–208 (mid 179) | 716 |
| 1945 (age 81 in 2026) | 326–372 (mid 349) | 765 |

## Colombia Family-View Literature Estimates (1899–1934, family view only)

For the Colombia family-view pilot, birth years **1899–1934** are available using the same Brass-logit relational scaling extended with approximate literature-based life-expectancy anchors (published pilot values, pending demographer review): `1899 ≈ 29.0`, `1910 ≈ 31.0`, `1920 ≈ 32.0`, `1930 ≈ 34.0`, joined to the approved `1935 = 36.2` anchor. The pilot chooses the conservative historical series consistent with the approved 1935 anchor; literature also reports a higher ~40-year series for the first decades of the 20th century.

Sources: Flórez Nieto (2000), *Las transformaciones sociodemográficas en Colombia durante el siglo XX* (Banco de la República / Tercer Mundo); Flórez y Romero (2010), “La demografía de Colombia en el siglo XIX”, in Meisel y Ramírez (eds.), FCE / Banco de la República (cited in Borradores de Economía 1027, 2017); Ocampo y Romero Baquero (2024), *CEPAL Review* 143 (life expectancy ≈ 30 years in 1905; infant mortality ≈ 187 per 1,000). In the family graph these estimates — together with the 1935–1949 modeled backcast — are drawn as a **dashed line until 1950**, where official UN WPP 2024 estimates begin.

| Colombia Birth Year | End of curve (per 1,000, pilot band) | Reached age 5 (per 1,000) |
| :--- | :--- | :--- |
| 1899 (age 100 in 1999; WPP table cap) | 0–28 (mid 2) | 575 |
| 1905 (age 100 in 2005; WPP table cap) | 0–28 (mid 2) | 591 |
| 1930 (age 96 in 2026) | 0–42 (mid 13) | 648 |
