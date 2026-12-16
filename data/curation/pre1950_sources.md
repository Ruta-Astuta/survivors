# Pre-1950 Mortality Sources by Country (Task S curation dossier)

**Status:** Working dossier, 2026-12-16. **Verify-status is explicit per row**; rows marked
`unverified` are candidates only and MUST NOT be committed as real fixtures or used to publish
pre-1950 curves until licence terms and coverage are checked by the maintainer/demographer.

**Product target:** the spec promises cohorts from **1926** (people aged 90 in a 2026 edition).
`DatasetVintage` is manifest-driven: each country's `min_birth_year` must be set to the first
**verified fully supported** birth year below, and earlier years must display an honest
"not yet available" state (never a silent gap or invented digits). No source here is wired into
ingest yet if verify-status is not `verified-and-ingested`.

**Licence rule (Task S Step 4.8):** commit real slices only from HMD (CC BY 4.0), UN WPP
(CC BY 3.0 IGO), Natural Earth and Wikidata. Use synthetic fixtures in the real schema for
IPUMS, LAMBdA, ACLED and EM-DAT. Do not redistribute LAMBdA or HLD slices until their terms
explicitly allow it.

## Coverage table (all 10 target countries)

| ISO2 | Country | Pre-1950 source(s) | Licence / terms | Verified source coverage | First supported birth year | Target `min_birth_year` | Verify-status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| CO | Colombia | **Implemented:** Brass-logit backcast anchored to LAMBdA/DANE 1938 & 1944 + UN WPP 1950; **family-view pilot:** literature-based estimates for 1899–1934 (Flórez 2000; Flórez y Romero 2010; Ocampo y Romero 2024; see `prototype/SOURCES.md`); **candidate:** LAMBdA (UW–Madison CDHA), DANE historical life tables, HLTDB/HLD | LAMBdA: registration required, redistribution terms **not verified**; DANE: official statistics, licence **verify**; HMD/HLD user agreement **verify** | HLD/HLTDB tables only 1950, 1960, 1964, …; LAMBdA spans 1848–2014 (life tables unadjusted/adjusted) | **1935** implemented for main views; **1899** family-view pilot only (1899–1934 literature estimates, dashed until 1950; 1926–1934 still missing from main views) | 1926 | **Partial:** 1938/1944 anchors documented in `prototype/SOURCES.md`; 1935 anchor needs citation or drop; 1899–1934 family estimates are pilot values pending demographer review; LAMBdA licence unverified; demo sign-off pending |
| BR | Brazil | LAMBdA; IBGE historical statistics / `{censobr}` enhancement; HLD/HLTDB (only 1950+) | LAMBdA **verify**; IBGE official open data (verify terms); `{censobr}` academic licence (verify) | HLD/HLTDB tables 1950, 1960, 1970, …; LAMBdA 1848–2014 (registration) | **1950** (UN WPP 2024 only today) | 1926 | **Unverified / not ingested** — pre-1950 source and licence not cleared |
| MX | Mexico | LAMBdA; CONAPO / INEGI historical life tables; HLD/HLTDB (only 1950+) | LAMBdA **verify**; CONAPO/INEGI official data (verify redistribution) | HLD/HLTDB tables 1950, 1959–1962, …; LAMBdA 1848–2014 (registration) | **1950** (UN WPP 2024 only today) | 1926 | **Unverified / not ingested** |
| AR | Argentina | LAMBdA; INDEC historical tables; HLD/HLTDB | LAMBdA **verify**; INDEC official data (verify terms); HLD user agreement **verify** | HLD/HLTDB: 1914, 1946–1948, 1947, 1950, … (sparse, not continuous); LAMBdA 1848–2014 (registration) | **1950** (UN WPP 2024 only today) | 1926 | **Unverified / not ingested** — pre-1950 years need an interpolated/model method like Colombia's, anchored to LAMBdA/HLTDB/INDEC |
| ES | Spain | HMD `ESP` period Lexis triangles (1908–2023); HLD has additional tables (1911–2004 etc.) | HMD **CC BY 4.0**; HLD user agreement **verify** | HMD period 1908–2023; cohort tables only 1908–1932 cohorts | **1926** (HMD period coverage starts 1908, so 1926+ fully covered; 1926 is product floor) | 1926 | **Coverage verified** from HMD Data Availability; **HMD `ESP.zip` downloaded 2026-12-16 and pinned**; Gate S real reference run **no-go** (both diagonal variants miss `<= 0.5 pp`, see `science_gate.md` §8); pre-1950 ingest not wired into packs |
| US | United States | HMD `USA` period Lexis triangles (1933–2024); **missing 1926–1932 candidate:** HLD/HLTDB USA tables (1900–1999) or US Historical Statistics / USMDB | HMD **CC BY 4.0**; HLD user agreement **verify**; USMDB terms **verify** | HMD period 1933–2024; **no HMD cohort tables**; HLD has sparse US tables (1900–1999) | **1933** (HMD); cohorts 1926–1932 lack period years 1926–1932 | 1926 | **HMD coverage verified, 1926–1932 blocked on an additional verified source**; **HMD `USA.zip` downloaded 2026-12-16 and pinned**; Gate S real run: `adjacent_average` 74/74 pass (max 0.477 pp), `single_year` fails 1950 (0.521 pp); pre-1950 ingest not wired |
| CA | Canada | HMD `CAN` period Lexis triangles (1921–2023) | HMD **CC BY 4.0** | HMD period 1921–2023; no HMD cohort tables | **1926** (full coverage; HMD starts 1921) | 1926 | **Coverage verified**; **ingest blocked on HMD credentials**; demographer sign-off pending |
| FR | France | HMD `FRATNP` / `FRACNP` period Lexis triangles (1816–2024) | HMD **CC BY 4.0** | HMD period 1816–2024 | **1926** (full coverage; HMD starts 1816) | 1926 | **Coverage verified**; **ingest blocked on HMD credentials**; demographer sign-off pending |
| SE | Sweden | HMD `SWE` period Lexis triangles (1751–2025) | HMD **CC BY 4.0** | HMD period 1751–2025; cohort tables only 1751–1934 cohorts | **1926** (full coverage; HMD starts 1751) | 1926 | **Coverage verified**; **ingest blocked on HMD credentials**; demographer sign-off pending |
| JP | Japan | HMD `JPN` period Lexis triangles (1947–2024); **missing 1926–1946 candidate:** HLD Japan tables (1921–1935, 1939–1963, sparse) or Japan Statistical Yearbook | HMD **CC BY 4.0**; HLD user agreement **verify**; Japan official statistics terms **verify** | HMD period 1947–2024; **no HMD cohort tables**; HLD has scattered 1891–1963 tables | **1947** (HMD); cohorts 1926–1946 lack period years 1926–1946 | 1926 | **HMD coverage verified, 1926–1946 blocked on an additional verified source**; **ingest blocked on HMD credentials**; demographer sign-off pending |

## Blocked items (must resolve before Task 2 breadth)

1. **HMD ESP/USA intake done, CA/FR/SE/JP not downloaded** — credentials were supplied locally
   on 2026-12-16 (never committed); ESP/USA zips are pinned and the pre-registered reference run
   was executed as a **no-go** (`science_gate.md` §8). CA/FR/SE/JP downloads remain pending.
2. **US 1926–1932** and **JP 1926–1946** lack pre-HMD period coverage; a verified, licensed
   source must be chosen or `min_birth_year` must be set to 1933 (US) / 1947 (JP) with an honest
   "not yet available" UI state for earlier cohorts.
3. **Latin American 1926–1949 (BR, MX, AR, and CO 1926–1934)** — LAMBdA registration/licence and
   redistribution terms are unverified; HLD/HLTDB tables are sparse. Any Brass-logit backcast
   needs published anchors (and the uncited CO 1935 anchor must be sourced or dropped) and a
   demographer-approved splice rule; see `docs/validation/science_gate.md`. The Colombia family
   view pilot now exposes literature-based **1899–1934** estimates (dashed until 1950) pending
   demographer review; these do not unlock the main timeline/compare views.
4. **Demographer sign-off** — pre-registered methods were signed off 2026-12-17 (`science_gate.md`
   §7b); the ESP no-go requires a written method revision before Task 2 breadth.

## Sources checked (2026-12-16)

- HMD Data Availability: <https://www.mortality.org/Data/DataAvailability> (period/cohort coverage
  for CAN, ESP, FRATNP, JPN, SWE, USA retrieved and recorded above).
- HLD / Human Life-Table Database Data Availability: <https://www.lifetable.de/Data/DataAvailability>
  (sparse table years for ARG, BRA, CAN, COL, ESP, FRA, JPN, MEX, SWE, USA retrieved).
- LAMBdA 2 overview: <https://www.ssc.wisc.edu/cdha/latinmortality2/?page_id=11> (covers 1848–2014;
  registration required; life tables, deaths from 1900).
- UN WPP 2024 life tables: pinned in `sources.lock.json` (CC BY 3.0 IGO; begins 1950).
