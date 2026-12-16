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
| **Wikidata & Wikipedia** | Wikimedia Foundation | **CC0** (Wikidata) / **CC BY-SA 4.0** (Wikipedia) | Yes w/ link & attribution | Yes (short facts + Wikipedia links only) |
