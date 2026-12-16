# Data Attribution, Licensing & Redistribution Matrix

Every upstream dataset used in Survivors must have its license and redistribution terms verified **before** ingestion and pinned in `sources.lock.json` (URL, vintage, retrieval date, SHA-256).

| Dataset | Publisher | License / Terms | Raw Redistribution Allowed? | Derived Cohort Tables Allowed? |
| :--- | :--- | :--- | :--- | :--- |
| **UN WPP 2024** | UN DESA Population Division | UN open data w/ attribution | Cite official UN URLs | Yes, with vintage citation |
| **HMD & STMF** | UC Berkeley & MPIDR (`mortality.org`) | **CC BY 4.0** | Yes w/ CC BY 4.0 attribution | Yes w/ CC BY 4.0 attribution |
| **USMDB / CHMD / JMD** | Respective national mortality projects | Open academic attribution | Verify per-portal notice | Yes w/ citation |
| **LAMBdA** | UW–Madison Center for Demography | Free registration; fixed archive | **Do not redistribute raw** without explicit confirmation | Verify terms before Zenodo DOI release |
| **HLTDB** | MPIDR / HMD Project (`lifetable.de`) | Open academic attribution | Cite portal | Yes w/ citation |
| **IPUMS International** | University of Minnesota | Registration + microdata non-redistribution | **Never redistribute microdata** | Aggregate validation ratios w/ citation only |
| **`{censobr}` / IBGE** | Pereira & Barbosa (`10.31235/osf.io/yfq5j`) / IBGE | Open-source / Brazilian public census | Cite IBGE + `{censobr}` | Yes, aggregated intercensal checks w/ citation |
| **NSOs (CONAPO, DANE, INDEC, INE, INSEE, SCB, Eurostat)** | Official national/EU statistical agencies | National open government licenses | Verify per-portal | Yes w/ source URL & retrieval date |
| **Natural Earth v5+** | Natural Earth | **Public Domain** | Yes | Yes |
| **Wikidata & Wikipedia** | Wikimedia Foundation | **CC0** (Wikidata) / **CC BY-SA 4.0** (Wikipedia) | Yes w/ link & attribution | Yes (short facts + Wikipedia links + CC BY-SA attribution) |
| **GDELT (BigQuery)** | The GDELT Project | Open discovery dataset (verify current terms) | Discovery only; never redistribute bulk | Event counts/URLs as discovery input only |
| **UCDP GED** | Uppsala University Dept. of Peace & Conflict Research | Open academic license (pin release version) | Cite pinned release | Yes, curated factual summaries w/ citation |
| **ACLED** | Armed Conflict Location & Event Data Project | Registered non-commercial terms | **Never redistribute raw** | Verification / counts only per terms |
| **DesInventar Colombia** | UNGRD / La Red / UNDRR | Verify portal reuse terms before release | Verify per-portal | Yes, curated disaster milestones w/ citation |
| **ReliefWeb API** | UN OCHA | Public humanitarian API (registered appname) | Cite API document URLs | Yes, short summaries w/ link |
| **EM-DAT** | CRED (UCLouvain) | Registered research / non-commercial terms | **Never redistribute restricted fields** | Confirmation only (no restricted redistribution) |
| **PAHO/WHO & INS Colombia** | Pan American Health Organization / Instituto Nacional de Salud | Official public health bulletins | Cite official bulletin URLs | Yes, short health-event summaries w/ citation |
| **CNMH / Verdad Abierta / Rutas del Conflicto & Hemeroteca Digital / BanRep** | Colombian memory institutions & national libraries | Public memory reports / archival consultation | Link-only citations | Yes, neutral attributed factual summaries |
| **Colombian & International Editorial Archives** | El Tiempo, El Espectador, Semana, El Colombiano, La Silla Vacía, La Liga Contra el Silencio, Colombia Reports, BBC Mundo, El País América | Copyrighted news archives (zero paywall bypass) | **Never redistribute article bodies** | Original short factual summary + outbound citation link only |
