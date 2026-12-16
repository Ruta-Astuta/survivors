# Phase 0 Prototype Data Sources & Verification Ledger

- **Compiled on:** 2026-12-16
- **Dataset Vintage:** UN World Population Prospects 2024 (verified active as of December 2026; UN postponed next revision to July 11, 2027)
- **Reference Convention:** As of mid-2026 edition; age reached in 2026 (`age = 2026 - birth_year`).
- **Coverage:** Complete single-year Lexis-diagonal cohort survivorship for all 10 target countries (`CO, BR, MX, AR, ES, US, CA, FR, SE, JP`) for birth years `1950–2026`. Calendar years `1950–2023` use UN WPP 2024 estimates; `2024–2026` use UN WPP 2024 Medium Variant projections (tagged explicitly in the timeline coverage stripe).
- **Pre-1950 & Subnational (Admin-1) Note:** In Phase 0, cohorts born `1926–1949` and uncomputed Admin-1 subregions display honest letter placeholders (`entre A y B de cada 1.000`) rather than invented digits until Wave 1/2 real LAMBdA/HMD/NSO ingestion runs.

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
