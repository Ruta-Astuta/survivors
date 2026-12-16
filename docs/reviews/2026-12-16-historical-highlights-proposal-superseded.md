> **SUPERSEDED** by `docs/plans/2026-12-16-colombia-historical-highlights-pilot.md` (Rev 2.1, JSON-first `.json` asset). Kept for history only.

# Survivors — Historical Highlights Ingest (Revised) & Colombia Pilot Plan

**Date:** 2026-12-16
**Status:** Proposal for review. Adds to `docs/specs/2026-12-16-survivors-design-rev2.md` §2.1 ("Data-Driven Timeline Shock Annotations") and §4.3 (packs), and to `docs/plans/2026-12-16-survivors-implementation-plan.md`.
**Scope:** Offline, precomputed historical context per `(year, place)`; Colombia (`CO`) end-to-end test case; expansion of news and structured sources.

---

## 1. Verdict on the Proposed Plan

**Keep:**
- Precompute offline; ship static, versioned assets; zero runtime calls, rate limits, API bills or third-party requests.
- MediaWiki Action API, Wikidata SPARQL and GDELT BigQuery as *discovery* sources.
- Strict JSON schema, logged source URLs/revisions, and bundling per country.

**Revise before building:**

1. **Split two concepts that must not be merged.** *Shock annotations* (analytical: a detected mortality spike plus its sourced explanation) and *context highlights* (editorial: 1–3 sourced historical facts for a year/place) have different validation bars, different UI treatments and different failure modes. GDELT "top media-covered events" must never be used to *explain* a curve.
2. **"Top media-covered" is not "relevant to survival".** GDELT salience selects coups, protests and violence and is skewed to English-language and recent coverage. Replace it with a controlled editorial taxonomy and relevance ranking (health/demographic first, then disaster, conflict, policy, science; multiple independent sources; link to detected shocks where possible).
3. **No automatic publishing.** The LLM may structure and translate candidates only. Every published event needs `status = approved`, reviewer and date in a curation ledger — the same fail-closed gate already used for notables. An LLM-chosen "top 3–5" is neither verifiable nor neutral.
4. **Wikipedia/Wikidata/GDELT alone are too thin and uneven.** Add domain sources for conflict, disasters and health, and Colombian editorial archives for verification (see §3.2). GDELT and Wikipedia are discovery inputs, rarely the final citation.
5. **Do not bundle events inside the existing country pack.** Three languages × 100 years × 3 events does not fit a ~120 KB pack alongside geometry, survival tables and notables. Use a separate lazy asset `events/{iso2}.{hash8}.bin` with its own budget (estimates in §2.4).
6. **Licensing and attribution are missing.** Wikipedia text is CC BY-SA (derived summaries need attribution/share-alike awareness); GDELT, UCDP, ACLED, DesInventar, ReliefWeb, EM-DAT and Colombian outlets each have terms. Record license/terms per source in `sources.lock.json`; never redistribute article bodies; cite links only.
7. **Regional (Admin-1) scope is over-promised.** GDELT ADM1 codes need a crosswalk and are noisy; subregion coverage is thin outside major cities. Make country-level the requirement for v1 and Admin-1 an opt-in second wave (the Colombia pilot tests both).
8. **"Immutable" is the wrong assumption.** Facts don't change; archives, corrections and historiography do. Build a correction path (ledger edit → re-hash → `whats_new.json` entry) and annual refresh, not a one-time dump.
9. **Add the safeguards from the rest of Survivors:** untrusted fetched text treated as data (prompt-injection defense), evidence-quote grounding, deterministic rebuilds, geo crosswalk validation, reference-year bounds, coverage KPIs, no-filler rule for empty years, and a defensible estimate of human review hours.

---

## 2. Revised Architecture

### 2.1 Two Layers on the Timeline

| Layer | Purpose | Source of truth | Validation bar | UI |
| :--- | :--- | :--- | :--- | :--- |
| **ShockAnnotation** | Explain a specific bend in the survival curve | Auto-detected deviation in cohort mortality, cross-checked with HMD STMF where available + a cited explanation | Must be tied to a detected spike; cited, country-reviewed | Marker on the curve near the bend |
| **HistoricalHighlight** | Context: what else happened in that place and year | Curated event ledger built from multi-source candidates | Human-approved; ≥ 1 authoritative source; editorial policy | Optional layer, category chips, cards |

Both are keyed by calendar year (the cohort's age = event year − birth year). Year precision is required; month/day optional only when verified.

### 2.2 Event Schema (strict, all three languages)

```json
{
  "id": "co-1985-001",
  "year": 1985,
  "scope": "country",
  "iso2": "CO",
  "admin1_id": null,
  "category": "health|disaster|conflict|policy|economy|science|demography",
  "shock_link": null,
  "title":   { "es": "…≤70 chars…", "pt": "…", "en": "…" },
  "summary": { "es": "…≤160 chars…", "pt": "…", "en": "…" },
  "sources": [
    {
      "publisher": "…", "title": "…", "url": "https://…",
      "published_date": "1985-11-14", "retrieved": "2026-12-16",
      "revision_id": null, "snapshot_sha256": "…",
      "license": "CC-BY-SA-4.0|CC-BY-4.0|public-domain|link-only|…"
    }
  ],
  "review": { "status": "approved", "reviewer": "…", "review_date": "2026-12-16", "notes": "" }
}
```

Rules: every summary must be supported by at least one source whose URL and snapshot hash are recorded; numbers appear only if present in the cited source; no cause/manner of death for individuals; no named private people; no graphic detail; `id` is stable across releases.

### 2.3 Offline Pipeline (Candidate → Draft → Human → Pack)

1. **Candidate extraction adapters** — one adapter per source family, all behind `SourceTransport` with fixture replay; raw payloads snapshotted and hashed (WARC for HTML; `.rscr` fallback for portals lacking APIs/bulk).
   - *Wikimedia:* MediaWiki Action API on `es.wikipedia` and `en.wikipedia` (`action=query&list=search`, `list=categorymembers`, `action=parse`, `prop=revisions`) to discover year/country articles and categories — do not assume page titles exist; let the API tell us. Store `revid`.
   - *Wikidata SPARQL:* events linked to Colombia (`wdt:P17 wd:Q739`), dated with `P585` inside the year window, typed as events/significant events (`P793`, event subclasses) with coordinates where available.
   - *GDELT via BigQuery:* parameterized query with partition pruning and `maximum_bytes_billed`; group by `(year, ActionGeo_ADM1Code)`, rank by distinct sources and `NumArticles`; export top events *with article URLs and GKG themes* for cross-checking. GDELT 2.0 (2015+) carries ADM1 codes; verify whether the historical table gives the same granularity. Treat as *discovery only* — known location errors and conflict/protest bias.
   - *Domain datasets:* conflict (UCDP GED, optional ACLED), disasters (DesInventar, ReliefWeb, EM-DAT only as confirmation), health (PAHO/WHO alerts, INS Colombia bulletins), official statistics (DANE census/vital-statistics milestones). Use these for the factual backbone of sensitive/high-impact events.
   - *Editorial archives & news:* outlets listed in §3.2 for verification and enrichment; RSS + snapshotting for the most recent years at annual refresh.
2. **Clustering, dedupe and deterministic ranking:** normalize place to `iso2` / `admin1_id` using a validated crosswalk (GDELT/GeoNames ADM1 codes → Survivors region IDs); canonical key `(year, place, category, normalized title)` plus Wikidata QID union; keep every supporting URL. Ranking rules are code, not LLM: shock-linked first, then independent-source count, official source tier, national scale; cap 1–3 country events/year (up to 4 in shock years) and at most 1 per Admin-1 per year.
3. **LLM draft structuring (optional, offline, reproducible):** input is clustered candidate + fetched source excerpts treated strictly as untrusted data (strip instructions; prompt-injection resistant prompt). Output strict schema with an `evidence_quote` per claim; a programmatic check rejects quotes not found verbatim in the snapshot and numbers absent from the source. Draft in Spanish from Spanish sources, then translate to PT/EN. Pin model name/version, prompt hash and run id in `sources.lock.json`. The LLM never sets `status = approved`.
4. **Human review ledger:** `data/curation/events_approved.csv` (`event_id, iso2, admin1_id, year, category, title_es/pt/en, summary_es/pt/en, source_urls, reviewer, review_date, status, notes`). `cohort-ingest` fails closed on any packaged event missing `approved` + reviewer. Editorial rules live in `governance/EVENTS_EDITORIAL_POLICY.md`.
5. **Pack emission and verification:** emit `events/{iso2}.{hash8}.bin` (country + optional admin1 slices) listed in `manifest.json` with its own hash; `verify-pack` checks schema, year within `[min_birth_year, reference_year]`, category vocabulary, source URL present, reviewer present, all three languages non-empty, length caps and Brotli budget. No event = no filler; the UI simply shows nothing for that year.

### 2.4 Size Budget and Placement

Per event: ~1 KB raw (±800 bytes of three-language title/summary plus metadata).

| Events (country-level) | Raw | Brotli (approx.) | Fit |
| :--- | :--- | :--- | :--- |
| 100 (≈1/year) | ~100 KB | ~30–40 KB | Separate asset |
| 250 (≈2–3/year) | ~250 KB | ~75–100 KB | Separate asset, at the cap |
| 300+ or adding Admin-1 | ~300 KB+ | > 100 KB | Split by scope or lazy per-Admin-1 |

Decision: keep events **out** of `boot` and out of the per-country geometry/survival pack; lazy-load `events/{iso2}.{hash8}.bin` with the country view; cap the asset at 80 KB Brotli for v1.

### 2.5 Corrections and Releases

Ledger edits via PR, re-hash the asset, update `manifest.json` and add a `whats_new.json` entry with reviewer credit. Never silently edit published text. Old hashed assets remain immutable on the CDN for rollback.

---

## 3. Colombia Pilot Plan (CO)

### 3.1 Objective, Scope and Deliverables

**Objective:** prove the pipeline end-to-end on one country, measure source yield and review cost, and decide whether to scale to 10 countries and Admin-1.

- **Scope:** Colombia (`CO`) and its departments/Bogotá D.C.; years 1926–2026 (reference year), attention on 1950–2026. Country-level events required; Admin-1 tested for a small set of departments chosen after extraction (at least Antioquia, Bogotá D.C. and one more with good yield) — never forced.
- **Deliverables:**
  - `data/curation/sources_co.md` — source access/licence matrix (from §3.2).
  - `data/sources/sources.lock.json` — URL, vintage, retrieved date, SHA-256 per raw download.
  - `data/curation/candidates_co.csv` — deduped candidates (target 300–800) with source refs and snapshots.
  - `data/curation/llm_runs_co.jsonl` — prompts/model/prompt-hash/rejections (if LLM used).
  - `data/curation/events_approved.csv` — target **60–120 approved events** (national + a handful of Admin-1), all three languages.
  - `events/CO.<hash8>.bin` test asset passing `verify-pack` and size budget.
  - `docs/validation/events_pilot_co.md` — coverage by decade, yield per source, rejection reasons, review hours, licence notes, gaps, go/no-go recommendation.
  - Draft `governance/EVENTS_EDITORIAL_POLICY.md`.
- **Non-goals:** mass-scraping paywalled archives, redistributing article text, auto-publishing LLM output, exhaustive Admin-1 coverage.

### 3.2 Colombia Source Portfolio (expanded)

Roles: **D** = discovery, **V** = verification/citation, **B** = backbone for sensitive events. Verify access and terms for each before use; record the result in `sources_co.md`.

**Structured / machine-readable**

| Source | Gives | Access | Notes / terms to verify | Role |
| :--- | :--- | :--- | :--- | :--- |
| Spanish Wikipedia (+ English Wikipedia) | Year/country articles, categories, timelines, monthly current-events archives | MediaWiki Action API; store `revid` + snapshot | CC BY-SA; attribution & share-alike for derived text; coverage thin before ~1980; common starting point for dates/sources | D, V |
| Wikidata SPARQL | Events with Colombian country link, `P585` dates, `P793`, coordinates, sitelinks | Query service API | CC0; sparse dates and event coverage; notability proxy via sitelinks | D |
| GDELT 2.0 / historical via BigQuery | Media-salience counts by `(year, GDELT ADM1)`, article URLs, GKG themes | BigQuery public dataset; needs a GCP billing project; partition filters + byte cap | Verify dataset names/coverage, ADM1 code crosswalk, terms; conflict/protest and English-language bias; location errors | D |
| UCDP Georeferenced Event Dataset | Geocoded conflict events by admin1/year | UCDP API / bulk download (pin the release version you use) | Verify licence; Colombia covered from 1989; events (not narratives) | B (conflict) |
| ACLED | Conflict/protest events, curated | Registered access/API | Verify Colombia start year & non-commercial terms; counts/verification only | V (conflict) |
| DesInventar Colombia (UNGRD/La Red) | Disaster events by department/year (floods, landslides, earthquakes, fires) | Portal/query export; use `rscr` fallback if no bulk | Verify licence and reuse terms | B (disasters) |
| ReliefWeb API (OCHA) | Humanitarian reports, disaster summaries, appeals | Public API (`api.reliefweb.int`) with appname | Verify API terms; documents (not events); good for major emergencies | D, V |
| EM-DAT (CRED) | Major disaster records | Registration; research/non-commercial terms | Do not redistribute restricted fields; use only for confirmation | V |
| PAHO/WHO alerts; INS Colombia bulletins | Epidemics, vaccination campaigns, health emergencies | Web/API portals; `rscr` snapshots | Verify terms; official health bulletins are strong citations | B (health) |
| DANE | Census-year milestones, vital statistics history, technical bulletins | Official portal/bulk | Public official data with citation; good for demographic context | B |

**Editorial / news archives (verification and enrichment)**

| Source | Why include it | Access approach (verify ToS, robots, paywalls) | Role |
| :--- | :--- | :--- | :--- |
| El Tiempo (eltiempo.com) | National paper of record, long archive | Archive search pages; link and short facts only; no paywall bypass | V |
| El Espectador | National paper of record; strong 20th-century coverage | Search/archives; link only | V |
| Semana | Long-form national coverage, dossiers/timelines | Site search; link only | V |
| El Colombiano (Medellín) | Antioquia/regional coverage | Site search; link only | V (Admin-1) |
| La Silla Vacía | Policy/politics context, timelines | Site search; link only | V |
| La Liga Contra el Silencio | Regional/community media network | Directory of stories; link only | D, V (Admin-1) |
| Rutas del Conflicto, Verdad Abierta, Centro Nacional de Memoria Histórica (CNMH) | Documented conflict memory, neutral factual framing for sensitive events | Public reports/sites; citations | B, V (conflict) |
| Colombia Reports | English-language Colombia news archive | Site search; verify reuse terms | V |
| International cross-checks (BBC Mundo, El País América, Reuters/AP pages) | Second source for contested or high-impact claims | Link only | V |
| Biblioteca Nacional de Colombia (Hemeroteca Digital); Banco de la República (Biblioteca Virtual / economic history) | Pre-1980 print verification, historical context | Manual consultation/portal search; verify terms | V (pre-1980) |
| Outlet RSS feeds (El Tiempo, El Espectador, Semana, El Colombiano, La Silla Vacía, Colombia Reports, etc.) + Google News RSS queries | Ongoing coverage for the trailing 12–18 months | Annual refresh only; snapshot with WARC; candidate generation only | D (recent years) |

Notes:
- Prefer Spanish-language Colombian primary sources; English for cross-checks and international context. Portuguese is a translation target for launch, not a source language.
- Every published event cites at least one directly reachable URL and a stored snapshot hash; conflict/politics-sensitive items need either two independent sources or one institutional source (CNMH, UCDP, official bulletin) plus editorial review.
- `rscr` is the fallback only for portals with no API/bulk export; snapshots are replayed offline.

### 3.3 Queries and Data Steps

- **Wikipedia/Wikidata (1926–2026):** use the Action API search + category members for year-in-Colombia categories in both languages (discover actual titles; do not hardcode), plus Wikidata SPARQL for Colombia-dated events and "point in time" items; store revision ids.
- **GDELT BigQuery (verify coverage windows and dataset names):** partition-filtered, byte-capped query grouping by year and ADM1, with top event rows exported alongside article URLs and themes for cross-checking. Map GDELT ADM1 codes to Survivors region IDs through a checked crosswalk table; validate it against a few known places before trusting any regional count.
- **Conflict/disaster/health (1989+/available years):** pull UCDP/DesInventar/ReliefWeb/PAHO/INS records for Colombia; aggregate by year and, where present, admin1; these become high-confidence backbone candidates, not auto-approved events.
- **Dedupe & rank:** cluster candidates by canonical key/QID; rank by shock-link relevance, source tier, independent corroboration, then scale. Sample-check GDELT-top versus backbone lists to see how much each source contributes.

### 3.4 Candidate Review Workflow and Editorial Policy

- **Candidate file:** every row keeps raw source URLs, snapshot hashes, extracted date/place, category guess, and LLM draft (if used) in separate columns from final fields.
- **Review:** the maintainer reviews all events; for sensitive conflict-era entries, ideally a second reviewer (Colombian teacher/historian) signs off. Budget **6–12 hours** for 60–120 events including source checks.
- **Policy (draft):** purpose is to contextualize survival; cover health/demographic/policy/science and major national events; neutral, sourced, dated wording; no partisan framing; no graphic detail; no cause/manner of death of individuals; contested claims attributed; corrections and removal requests accepted with a documented path; credit sources and reviewers.
- **Test set of expected hits (to be verified against sources, not pre-approved):** 1948 Bogotazo, 1985 Armero tragedy (Tolima) and Palace of Justice siege, 1991 Constitution, 1999 Armenia (Quindío) earthquake, 2016 peace agreement, 2020 COVID-19 pandemic. Use these only to check that the pipeline surfaces them with solid sources.

### 3.5 Steps and Schedule (6–7 working days)

| Day | Step | Output / exit check |
| :--- | :--- | :--- |
| 1 | Source access & licence matrix; check API/portal reachability and terms | `sources_co.md`; list of blocked/unclear sources |
| 1–2 | Run structured extractors for CO; snapshot raw responses with SHA-256 | raw snapshots + `sources.lock.json` |
| 2–3 | Cluster/dedupe/rank; build candidate CSV | `candidates_co.csv` (300–800 rows) |
| 3 | LLM draft structuring with evidence quotes + programmatic validation (optional if unavailable) | validated draft rows; rejection log |
| 4–5 | Human review, verify sources, write ES/PT/EN text, record reviewer/date | `events_approved.csv` (60–120 approved) |
| 6 | Emit `events/CO` asset, run verify + size gate, smoke test render | passing verify; asset ≤ 80 KB Brotli |
| 7 | Write pilot report; scale/no-scale recommendation | `events_pilot_co.md`; go/no-go |

### 3.6 Acceptance Criteria and Scale Gate

- All packaged events have `approved` status, reviewer + date, ≥ 1 checked source URL + snapshot hash, all three language fields.
- `verify-pack` passes; `events/CO` ≤ 80 KB Brotli.
- Coverage report shows per-decade coverage; target for scaling: **≥ 1 approved country-level event in ≥ 60% of years 1975–2025** and **≥ 90% of years 2000–2025**, with zero filler. Pre-1950 gaps are expected and acceptable.
- Review effort ≤ 15 hours; source yield and rejection rate recorded per source.
- **No-scale triggers:** < 40 defensible events, review hours > 15, or any unresolved licence/terms issue for a backbone source.

### 3.7 Risks (Colombia-specific)

| Risk | Mitigation |
| :--- | :--- |
| Conflict content re-traumatizes readers or is politically framed | Neutral wording, institutional/memory sources, dual review, category filter, no graphic detail, grief-informed policy |
| Source availability: paywalls, dead search pages, robots/ToS limits | Link-only citations, no circumvention, portfolio of alternatives, national library / official bulletins for older years |
| GDELT ADM1 code errors or wrong location | Validated crosswalk, spot-check samples, never sole source for regional claims |
| Regional skew (Bogotá/Antioquia over-represented) | Explicit regional coverage report; Admin-1 optional, not forced |
| LLM hallucination or prompt injection from fetched pages | Untrusted-text handling, verbatim evidence-quote check, numbers check, human approval gate, pinned model/prompt |
| Licence breach in derived summaries | Record licence per source, do not copy article bodies, CC BY-SA attribution for Wikipedia-derived text, review before pack emission |
| Hardcoded years drift | Derive all year bounds from pack manifest metadata |

---

## 4. Changes This Implies for the Existing Spec and Plan

| Document | Location | Proposed change |
| :--- | :--- | :--- |
| Spec Rev 2 | §2.1 last bullet ("Data-Driven Timeline Shock Annotations") | Replace with the two-layer ShockAnnotation + HistoricalHighlight model; link to the editorial policy; define categories |
| Spec Rev 2 | §4.3 packs | Add lazy `events/{iso2}.{hash8}.bin` asset with its own Brotli budget and manifest entry |
| Spec Rev 2 | §2.3 credits | Add Wikipedia/Wikimedia (CC BY-SA), GDELT, UCDP, DesInventar, ReliefWeb and any other redistributed source to `CREDITS.md` / `DATA_ATTRIBUTION.md` |
| Spec Rev 2 | §5 verification | Add event invariants: no approved-less events, source URL + snapshot required, translations complete, year within manifest bounds, size gate |
| Plan | Task 5 (`cohort-ingest`) | Add event pack compiler, `verify-pack` event checks, editorial-ledger schema |
| Plan | Task 4 (governance/classroom) | Add `governance/EVENTS_EDITORIAL_POLICY.md` |
| Plan | Task 9 (`cohort-web`) | Add highlights layer toggle, category chips, citation links (`rel="noopener noreferrer"`), accessible list alternative |
| Plan | new | Add the Colombia pilot as a Wave 0/1 spike using this document; feed its findings into scaling to the 10 countries |
