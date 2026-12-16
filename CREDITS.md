# Credits, Data Sources & Prior-Art Attribution

**Survivors** builds directly on decades of open demographic infrastructure, published methodology, and civic visualization work. We credit every data provider and intellectual inspiration prominently here, in `governance/DATA_ATTRIBUTION.md`, and inside the web application's **About / Sources & Credits** drawer.

---

## 1. Demographic & Geographic Data Sources

| Source | Coverage & Role | License / Terms |
| :--- | :--- | :--- |
| **United Nations Population Division — World Population Prospects 2024 (WPP 2024)** | National single-year complete life tables (`1950–2023` estimates + `2024–2026` medium projections) across all 10 initial countries. <https://population.un.org/wpp/> | UN open data attribution |
| **Human Mortality Database (HMD) & Short-Term Mortality Fluctuations (STMF)** | Gold-standard 1×1 period & cohort life tables (UC Berkeley & MPIDR, <https://mortality.org/>) for US, CA, JP, SE, FR, ES + weekly shock cross-checks. | **CC BY 4.0** (<https://mortality.org/Data/UserAgreement>) |
| **Subnational HMD-Family Databases (USMDB, CHMD, JMD)** | Direct Admin-1 life tables for US states (from 1941; AK/HI 1959), Canadian provinces/territories, and Japanese prefectures (from mid-1970s). | Open academic attribution |
| **LAMBdA (Latin American Mortality Database, UW–Madison) & Flórez (2000)** | Pre-1950 historical adjusted Latin American life-table anchors (<https://www.ssc.wisc.edu/cdha/latinmortality2/>), including Colombia `1935–1949` Brass-logit historical backcast (`1938` DANE census & `1944` LAMBdA anchors). | Free registration; check redistribution terms before raw re-release |
| **Human Life-Table Database (HLTDB)** | Historical national and subnational period life-table anchors (<https://lifetable.de/>). | Open academic attribution |
| **IPUMS International** | Independent successive-census `place_of_birth × year_of_birth` aggregate validation checks (aggregates cited only; microdata never redistributed). | Citation-only aggregate terms |
| **`{censobr}` (Rafael H. M. Pereira & Rogério Jerônimo Barbosa)** | Harmonized Brazilian population censuses (`1960–2022`) used for independent Brazil state-of-birth validation & completeness calibration. DOI: `10.31235/osf.io/yfq5j`. | Open-source R/Parquet package & IBGE census citation |
| **National Statistics Offices & Eurostat** | IBGE SIDRA (Brazil), CONAPO & INEGI (Mexico), DANE (Colombia), INDEC (Argentina), INE (Spain), INSEE (France), SCB (Sweden), Eurostat. | Official national open statistics |
| **Natural Earth (v5+)** | Country & Admin-1 vector boundaries and point-of-view disputed-boundary variants (<https://www.naturalearthdata.com/>). | Public Domain |
| **Wikidata & Wikipedia** | Structured metadata & biographies for human-curated living and deceased (`21+`) cohort peers, plus discovery & verification for historical timeline highlights. | **CC0** (Wikidata) / **CC BY-SA 4.0** (Wikipedia) |
| **Historical Context & Event Backbone Sources (Colombia Pilot & Expansion)** | **GDELT** (BigQuery media-salience discovery only), **UCDP Georeferenced Event Dataset (GED)**, **ACLED** (verification), **DesInventar Colombia** (UNGRD/La Red), **ReliefWeb API (OCHA)**, **EM-DAT (CRED, confirmation only)**, **PAHO/WHO & INS Colombia** bulletins, **CNMH / Verdad Abierta / Rutas del Conflicto**, **Biblioteca Nacional de Colombia (Hemeroteca Digital) / Banco de la República**, and Colombian editorial news archives (El Tiempo, El Espectador, Semana, El Colombiano, La Silla Vacía, La Liga Contra el Silencio, Colombia Reports — link-only citations). | Per-source license recorded in `sources.lock.json`; link-only citations for editorial archives (zero article redistribution) |

---

## 2. Demographic Visualization & Methodology Inspirations

* **Jon Minton** — [`JonMinton/Lexis_Surface_Difference_Maps`](https://github.com/JonMinton/Lexis_Surface_Difference_Maps) & `hmd_explorer`: Shaded contour Lexis surfaces and difference maps comparing mortality across populations and time.
* **Jorge Cimentada, Sebastian Klüsener & Tim Riffe (2020)** — [`cimentadaj/lexis_plot`](https://github.com/cimentadaj/lexis_plot), *"Exploring the demographic history of populations with enhanced Lexis surfaces"*, *Demographic Research* Vol. 42, pp. 149–164, DOI: `10.31235/osf.io/hxy7d`.
* **Ian Timaeus** — [`BugBunny/APCplot`](https://github.com/BugBunny/APCplot): Age-Period-Cohort triangular Lexis grids and multi-cohort life-course overlays.
* **Urban Genome Project (University of Toronto)** — *"Visualizing demographic evolution using geographically inconsistent census data"*, SocArXiv DOI: `10.31235/osf.io/a3gtd` (inspired our `BoundaryHarmonizationNote` for post-1926 Admin-1 splits/mergers).
* **Brazilian Subnational Mortality Completeness Research** — Bernardo Lanza Queiroz, Everton Lima, Marcos Gonzaga, and colleagues (DATASUS SIM vs. IBGE completeness, Death Distribution Methods, TOPALS).
* **Risk Communication & Legibility Research:**
  * Mirta Galesic, Rocio Garcia-Retamero & Gerd Gigerenzer (2009), *Health Psychology* (icon arrays for numeracy & 100 vs. 1,000 dot framing).
  * Cosima Piepenbrock et al. (2013), *Ergonomics* (positive polarity / dark ink on light paper legibility across younger and older adults).
* **Computational Demography References:**
  * John R. Wilmoth (2005), *"On the relationship between period and cohort mortality"*, *Demographic Research* 13, 231–280.
  * Dong, Shang, Hui & Bruhn (2025), *"A compositional approach to modeling cause-specific mortality with zero counts"*, *Annals of Actuarial Science* (zero-tolerant $\alpha$-CoDa).
  * Nathan Yau / **FlowingData** — pioneering interactive US cohort survival visual essays.
* **Engineering & Open-Source Governance:**
  * [`Ruta-Astuta/ruta-astuta-rust-template`](https://github.com/Ruta-Astuta/ruta-astuta-rust-template) — pure-Rust safety & hygiene baseline.
  * **Georgia Tech Open Source Program Office (OSPO)** — open-source release & license/dependency audit guidelines (<https://ospo.cc.gatech.edu/how-to-make-a-project-open-source-paragraph/>).
