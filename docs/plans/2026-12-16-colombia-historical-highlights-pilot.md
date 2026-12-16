# Survivors — Historical Highlights Ingest & Colombia Pilot Plan (Rev 2.1 Aligned)

**Date:** 2026-12-16  
**Status:** Approved for Wave 1/2 Execution (aligned with [Spec Rev 2.1](../specs/2026-12-16-survivors-design-rev2.md) and [Implementation Plan](2026-12-16-survivors-implementation-plan.md))  
**Scope:** Offline, precomputed historical context per `(year, place)`; Colombia (`CO`) end-to-end pilot (`Task 2b`); structured & editorial source portfolio.

---

## 1. Review Verdict & Rev 2.1 Alignments

This plan adopts the revised two-layer architecture and human-gated pipeline, with **three Rev 2.1 alignments** to fit our lean 3-crate workspace and zero-third-party architecture cleanly:

1. **JSON-First Lazy Asset (`events/{iso2}.{hash8}.json`, per Spec D10):** Emit **CDN-Brotli-compressed JSON** (`<= 80 KB` Brotli cap) rather than a custom `.bin` format at v1. Switch to a binary codec only if measured Brotli wire size exceeds `80 KB` on the Colombia pilot.
2. **3-Crate Workspace Mapping:** Implement candidate extraction, deterministic clustering/ranking, ledger validation, and `verify-pack` event checks inside `survivors-data` (`L1`), and render the optional highlights layer + accessible list inside `survivors-web` (`L2`) — keeping `survivors-core` (`L0`) pure.
3. **Pre-1950 Colombia Alignment:** Because the Phase 0 prototype and Wave 1 pipeline already compute Colombia's `1935–1949` historical backcast (anchored to LAMBdA / DANE 1938 & 1944), pre-1950 benchmark milestones such as the **1948 Bogotazo** sit directly on Colombia's live computed survival curve.

### Core Non-Negotiable Principles
* **Split two distinct concepts:** *Shock annotations* (analytical: detected mortality bend + cited demographic explanation) and *Historical highlights* (editorial: 1–3 sourced historical facts for a year/place) have different validation bars, UI treatments, and failure modes. Media salience (GDELT) must **never** be used to explain a mortality curve.
* **No automatic publishing:** Any LLM step drafts and translates candidates offline only; every published event requires `status = approved`, human reviewer, and review date in `data/curation/events_approved.csv`.
* **Prompt-injection & quote-grounding defense:** Treat all fetched web/archive text as untrusted data; require a verbatim `evidence_quote` verified programmatically against the stored snapshot, and reject any numeric claim absent from the cited source.
* **Zero runtime third-party requests:** Precompute offline, serve static hashed JSON same-origin, never redistribute paywalled article bodies, and open external citation URLs only on explicit user click (`rel="noopener noreferrer"`).
* **No filler for empty years:** Years without an approved event render nothing rather than low-signal trivia.
* **Corrections & annual refresh:** Facts stay versioned via ledger PR → asset re-hash → `manifest.json` + `whats_new.json` entry; old hashed assets stay immutable for rollback.

---

## 2. Architecture

### 2.1 Two Layers on the Timeline

| Layer | Purpose | Source of Truth | Validation Bar | UI Treatment |
| :--- | :--- | :--- | :--- | :--- |
| **`ShockAnnotation`** | Explain a specific bend in the survival curve | Auto-detected deviation in cohort mortality, cross-checked with HMD STMF where available + cited explanation | Must tie to a detected mortality spike; cited, country-reviewed | Marker directly on the curve near the bend |
| **`HistoricalHighlight`** | Context: what else happened in that place and year | Curated ledger (`data/curation/events_approved.csv`) built from multi-source candidates | Human-approved (`approved` + reviewer + date); `>= 1` authoritative source; conforms to `governance/EVENTS_EDITORIAL_POLICY.md` | Optional toggleable layer, category chips, calm cards + accessible list |

Both layers are keyed by calendar year (`cohort_age = event_year - birth_year`). Year precision is required; month/day is optional and shown only when verified.

### 2.2 Strict Multilingual Event Schema (`events/{iso2}.{hash8}.json`)

```json
{
  "id": "co-1985-001",
  "year": 1985,
  "scope": "country",
  "iso2": "CO",
  "admin1_id": null,
  "category": "health|disaster|conflict|policy|economy|science|demography",
  "shock_link": null,
  "title":   { "es": "…<=70 chars…", "pt": "…", "en": "…" },
  "summary": { "es": "…<=160 chars…", "pt": "…", "en": "…" },
  "sources": [
    {
      "publisher": "…",
      "title": "…",
      "url": "https://…",
      "published_date": "1985-11-14",
      "retrieved": "2026-12-16",
      "revision_id": null,
      "snapshot_sha256": "…",
      "license": "CC-BY-SA-4.0|CC-BY-4.0|public-domain|link-only|…"
    }
  ],
  "review": { "status": "approved", "reviewer": "…", "review_date": "2026-12-16", "notes": "" }
}
```

**Schema & Editorial Rules:**
* Every summary is backed by `>= 1` source with recorded URL and `snapshot_sha256`.
* Conflict/politically sensitive entries require either `>= 2` independent sources or `1` institutional memory/statistical source (CNMH, UCDP, official bulletin) plus editorial review.
* Numbers appear only if present in the cited source; zero cause/manner of death for named individuals; no named private individuals; no graphic detail; stable `id` across releases.

### 2.3 Offline Pipeline (`survivors-data`: Candidate → Draft → Human → Pack)

1. **Candidate extraction adapters (behind `SourceTransport` with offline fixture replay):**
   * *Wikimedia:* MediaWiki Action API on `es.wikipedia` and `en.wikipedia` (`action=query&list=search`, `list=categorymembers`, `action=parse`, `prop=revisions`) to discover actual year/country pages; record `revid` + snapshot.
   * *Wikidata SPARQL:* Colombia-linked events (`wdt:P17 wd:Q739`), dated via `P585` inside `[min_birth_year, reference_year]`, typed via `P793` / event subclasses, with coordinates where available.
   * *GDELT via BigQuery (discovery only):* Partition-pruned query with `maximum_bytes_billed`, grouped by `(year, ActionGeo_ADM1Code)`, ranked by distinct sources and `NumArticles`, exporting article URLs and GKG themes. Verify historical table coverage and validate GDELT ADM1 crosswalks before trusting regional counts.
   * *Domain backbones:* Conflict (UCDP GED, optional ACLED for verification), disasters (DesInventar Colombia, ReliefWeb API, EM-DAT confirmation only), health (PAHO/WHO alerts, INS Colombia bulletins), official demographics (DANE census & vital-statistics milestones).
   * *Editorial archives & news:* Colombian papers of record, regional outlets, memory institutions, national library archives, and trailing 12–18 month RSS snapshots (annual refresh only; link-only citations; zero paywall bypass).
2. **Deterministic clustering, dedupe & ranking (code, never LLM):**
   * Normalize locations via validated ADM1 crosswalk (`GDELT / GeoNames → Survivors admin1_id`).
   * Canonical key `(year, place, category, normalized_title)` + Wikidata QID union; retain all supporting URLs.
   * Rank: shock-linked first → independent-source count → official/institutional source tier → national scale. Cap **1–3 country events/year** (up to 4 in shock years) and **at most 1 per Admin-1/year**.
3. **Optional offline LLM draft structuring:**
   * Input: clustered candidate + untrusted source excerpts (prompt-injection-hardened wrapper).
   * Output: strict JSON with verbatim `evidence_quote` per claim; programmatic verifier rejects any quote not matching the stored snapshot verbatim or any numeric claim absent from the source.
   * Draft in Spanish from Spanish primary sources, then translate to PT/EN; pin model ID, prompt hash, and run ID in `sources.lock.json`. The LLM can **never** emit `status = approved`.
4. **Fail-closed human review ledger (`data/curation/events_approved.csv`):**
   * Columns: `event_id, iso2, admin1_id, year, category, title_es, title_pt, title_en, summary_es, summary_pt, summary_en, source_urls, reviewer, review_date, status, notes`.
   * `survivors-data` fails closed if any packaged event lacks `status = approved` and a named reviewer.
5. **Lazy pack emission & `verify-pack` checks:**
   * Emit `events/{iso2}.{hash8}.json` listed in `manifest.json` with its own content hash; keep out of boot and base country survival packs.
   * `verify-pack` validates: schema, `year` within manifest `[min_birth_year, reference_year]`, category enum, `>= 1` source URL + snapshot hash, `approved` + reviewer + date, non-empty ES/PT/EN strings within length caps (`<= 70` title / `<= 160` summary), and Brotli wire size `<= 80 KB`.

### 2.4 Size Budget (CDN-Brotli JSON)

| Country-Level Events | Raw JSON (~1 KB/event) | Estimated Brotli | Placement |
| :--- | :--- | :--- | :--- |
| 100 (~1/year) | ~100 KB | ~30–40 KB | Lazy `events/{iso2}.{hash8}.json` |
| 250 (~2–3/year) | ~250 KB | ~70–85 KB | At the `80 KB` v1 cap |
| 300+ or dense Admin-1 | ~300 KB+ | > 90 KB | Split country vs. lazy per-Admin-1 asset |

---

## 3. Colombia Pilot Plan (`Task 2b` — `CO`, 6–7 Working Days)

### 3.1 Scope & Deliverables
* **Scope:** Colombia (`CO`) national (`1926–2026`, focus `1935–2026` matching Colombia's live computed survival curve) + opt-in Admin-1 probe on 2–3 high-yield departments (at least Antioquia, Bogotá D.C., plus one more chosen after extraction — never forced).
* **Deliverables:**
  * `data/curation/sources_co.md` — verified access, robots/ToS, and license matrix.
  * `sources.lock.json` entries — URL, vintage, retrieved date, SHA-256 per raw snapshot.
  * `data/curation/candidates_co.csv` — deduped candidates (target `300–800`) with source refs & snapshot hashes.
  * `data/curation/llm_runs_co.jsonl` — model, prompt hash, and programmatic rejection log (if LLM drafting is used).
  * `data/curation/events_approved.csv` — target **60–120 approved events** (national + small Admin-1 slice) in ES/PT/EN.
  * `events/CO.<hash8>.json` passing `verify-pack` and `<= 80 KB` Brotli.
  * `docs/validation/events_pilot_co.md` — coverage by decade, source yield, rejection rates, human review hours, license findings, gaps, and scale go/no-go recommendation.
  * `governance/EVENTS_EDITORIAL_POLICY.md`.
* **Non-goals:** Bypassing paywalls, redistributing article text, auto-publishing LLM text, or forcing exhaustive Admin-1 coverage where records are thin.

### 3.2 Colombia Source Portfolio
Roles: **D** = Discovery, **V** = Verification/Citation, **B** = Backbone for sensitive/high-impact events.

* **Structured / Machine-Readable:** Spanish & English Wikipedia (MediaWiki Action API, `revid`, CC BY-SA 4.0 — D, V), Wikidata SPARQL (CC0 — D), GDELT 2.0/historical via BigQuery (partition-pruned + byte-capped — D only), UCDP GED (1989+ conflict — B), ACLED (registered/non-commercial check — V), DesInventar Colombia (UNGRD/La Red disasters by department — B), ReliefWeb API (OCHA — D, V), EM-DAT (CRED, confirmation only, never redistribute restricted fields — V), PAHO/WHO alerts & INS Colombia bulletins (health — B), DANE (censuses & vital-statistics milestones — B).
* **Editorial & Historical Archives (Link-Only Citations, Zero Paywall Bypass):** El Tiempo, El Espectador, Semana, El Colombiano (Antioquia), La Silla Vacía, La Liga Contra el Silencio (regional), Rutas del Conflicto / Verdad Abierta / Centro Nacional de Memoria Histórica (CNMH — B, V for conflict), Colombia Reports, international cross-checks (BBC Mundo, El País América, Reuters/AP), Biblioteca Nacional de Colombia (Hemeroteca Digital) & Banco de la República (pre-1980 print verification), and annual-refresh RSS snapshots for trailing 12–18 months.

### 3.3 Recall Benchmark Set (Pipeline Verification Only — Not Pre-Approved)
Confirm that the extraction + ranking pipeline surfaces solid, multi-source candidates for known historical milestones without hardcoding them: **1948 Bogotazo**, **1985 Armero tragedy (Tolima)** & **Palace of Justice siege**, **1991 Constitution**, **1999 Armenia (Quindío) earthquake**, **2016 peace agreement**, and **2020 COVID-19 pandemic**.

### 3.4 Schedule (6–7 Working Days)

| Day | Step | Output / Exit Check |
| :--- | :--- | :--- |
| 1 | Verify source reachability, robots/ToS, and licensing | `data/curation/sources_co.md` + blocked/unclear list |
| 1–2 | Run structured extractors for `CO`; snapshot raw payloads with SHA-256 | Raw snapshots + `sources.lock.json` |
| 2–3 | Cluster, dedupe, and deterministically rank candidates | `data/curation/candidates_co.csv` (`300–800` rows) |
| 3 | Optional LLM draft structuring (`evidence_quote` + numeric verification) | Validated drafts + `data/curation/llm_runs_co.jsonl` |
| 4–5 | Human editorial review (dual review on conflict items), ES/PT/EN copy | `data/curation/events_approved.csv` (`60–120` rows) |
| 6 | Compile `events/CO.<hash8>.json`, run `verify-pack` + Brotli size gate | Passing `verify-pack`; `<= 80 KB` Brotli |
| 7 | Publish pilot report & scale recommendation | `docs/validation/events_pilot_co.md` (go/no-go) |

### 3.5 Acceptance Criteria & No-Scale Triggers
* **Pass:** 100% of packaged events have `approved` + reviewer + date + `>= 1` checked source URL + `snapshot_sha256` + complete ES/PT/EN strings; `verify-pack` passes; `events/CO.<hash8>.json` `<= 80 KB` Brotli; coverage hits **`>= 1` approved national event in `>= 60%` of years `1975–2025`** and **`>= 90%` of years `2000–2025`** with zero filler; human review effort **`<= 15 hours`** (budgeted 6–12h).
* **No-Scale Triggers (stop & revise before expanding to 10 countries):** `< 40` defensible events, `> 15` human review hours, or any unresolved license/terms blocker on a backbone source.
