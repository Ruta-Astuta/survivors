# Events Editorial Policy — Shock Annotations & Historical Highlights

**Status:** Active policy (aligned with Design Spec Rev 2.1 §2.1 and the [Colombia Historical Highlights Pilot Plan](../docs/plans/2026-12-16-colombia-historical-highlights-pilot.md))  
**Date:** 2026-12-16  
**Applies to:** `ShockAnnotation` and `HistoricalHighlight` content, the human-approval ledger `data/curation/events_approved.csv`, compiled `events/{iso2}.{hash8}.json` assets, and all candidate/draft tooling in `survivors-data`.

Survivors places historical context next to cohort survival curves. That context must be accurate, sourced, non-sensational, and clearly separated from the demographic evidence itself. Every published entry is approved by a named human reviewer.

---

## 1. Two-Layer Model

| Layer | Purpose | Source of Truth | Validation Bar | UI Treatment |
| :--- | :--- | :--- | :--- | :--- |
| **`ShockAnnotation`** *(analytical)* | Explain a specific bend in the survival curve | Auto-detected deviation in cohort mortality, cross-checked with HMD STMF where available + cited demographic explanation | Must tie to a detected mortality spike/bend; cited; country-reviewed | Marker directly on the curve near the bend |
| **`HistoricalHighlight`** *(editorial)* | Context: what else happened in that place and year | Curated ledger `data/curation/events_approved.csv` built from multi-source candidates | Human-approved (`status = approved` + reviewer + date); `>= 1` authoritative source; conforms to this policy | Optional toggleable layer, category chips, calm cards + accessible list |

Rules:

* **Media salience never explains a mortality bend.** GDELT and similar media-volume signals are **discovery only**. Media salience or GDELT volume never explains, ranks as an explanation, or creates a mortality bend. Co-occurrence in a year is not causation.
* A `ShockAnnotation` cannot exist without a detected mortality bend and a cited demographic explanation. A `HistoricalHighlight` may exist in any year without touching the curve.
* Both layers are keyed by calendar year (`cohort_age = event_year - birth_year`). Year precision is required; month and day are optional and shown only when verified.
* Both layers share the event schema (`id`, `year`, `scope`, `iso2`, `admin1_id`, `category`, `shock_link`, multilingual `title`/`summary`, `sources`, `review`) and the same fail-closed approval ledger.

---

## 2. Wording, Tone & Hard Prohibitions

* **Neutral:** plain, descriptive, attributed language. No editorializing adjectives, no blame, no speculation about motives, no taking sides.
* **Dated:** every entry carries its calendar year. Summaries describe the event in its historical moment and never imply present-day status beyond the cited date.
* **Sourced:** every published entry has `>= 1` checked source URL and recorded `snapshot_sha256`; every claim can be traced to a stored snapshot.
* **Original summaries:** writers synthesize in their own words; no copied article paragraphs.
* **Never:** cause or manner of death for any named individual; named private individuals (public figures and public events only); graphic or sensational detail; unsolicited gruesome imagery; speculation on intent; unattributed claims.
* **Numbers:** a numeric claim appears only if it is present in the cited source. No invented demographic figures or estimates; never infer counts from media salience.
* **Multilingual:** complete Spanish (`es`), Portuguese (`pt-BR`), and English (`en`) strings are required. Titles `<= 70` characters and summaries `<= 160` characters per language.
* **Stable IDs:** each event keeps the same `id` across releases and never reuses an ID after withdrawal.

---

## 3. Category Taxonomy

Every event has exactly one primary category from this closed list:

| Category | Scope |
| :--- | :--- |
| `health` | Epidemics, pandemics, vaccination campaigns, health-system and public-health milestones (PAHO/WHO, INS, official bulletins). |
| `demography` | Censuses, vital-registration milestones, official population estimates and life-table releases (DANE, IBGE, INE, UN, etc.). |
| `disaster` | Earthquakes, floods, landslides, industrial or climate disasters with institutional records (DesInventar Colombia, ReliefWeb, EM-DAT confirmation only). |
| `conflict` | Armed conflict, peace agreements, transitional justice and memory-institution findings (UCDP GED, CNMH; subject to dual review). |
| `policy` | Constitutions, laws, institutional reforms and public-policy milestones. |
| `economy` | Economic crises, currency or trade reforms, agrarian and labour milestones with institutional or statistical sources. |
| `science` | Scientific, medical, technological or research-institution milestones. |

Categories are a content taxonomy, not a severity or importance ranking. When an event spans categories, choose the single most specific primary category and mention secondary aspects in the summary.

---

## 4. Conflict Sensitivity & Dual Review

Conflict, political, justice, or otherwise sensitive entries require heightened care:

* **Sourcing rule:** at least **two independent sources**, or **one institutional memory/statistical source** (for example CNMH, UCDP GED, an official bulletin or statistical agency) plus editorial review.
* **Dual review:** sensitive entries require two named human reviewers to approve independently. The primary reviewer signs `reviewer` and `review_date` in the ledger; the second reviewer is recorded in the `notes` column as `dual_review: <reviewer name> <YYYY-MM-DD>`. No sensitive entry is published with a single reviewer.
* **Neutral framing:** no side-taking in ongoing disputes; use the neutral disputed-boundaries policy (`governance/BOUNDARIES_POLICY.md`); attribute contested claims to their source rather than stating them in the project's voice.
* **Victims and memory:** no cause or manner of death, no graphic detail, and no naming of private victims. Use institutional, aggregate, or attributed descriptions.
* **Withdrawal without debate:** a sensitive entry may be corrected or withdrawn at any time through §8, regardless of who approved it.

---

## 5. Fail-Closed Human Approval Ledger

The single source of truth for what may be published is `data/curation/events_approved.csv`.

Exact columns:

```text
event_id, iso2, admin1_id, year, category, title_es, title_pt, title_en, summary_es, summary_pt, summary_en, source_urls, reviewer, review_date, status, notes
```

Rules:

* **Only approved rows publish.** Compilation requires `status = approved`, a named human `reviewer`, a valid ISO `review_date` (`YYYY-MM-DD`), complete ES/PT/EN strings, `>= 1` source URL, and a category from the taxonomy above.
* **Fail-closed:** any packaged event lacking an approved ledger row, reviewer, date, source, snapshot hash, or complete translation fails the build. Missing or malformed ledger rows fail compilation; there is no warn-only mode and no default approval.
* **No automatic publishing:** candidate extractors, deterministic clustering/ranking, and optional offline LLM drafting may only propose candidates or drafts. An LLM can **never** emit `status = approved` or write the ledger.
* **Quote grounding & prompt-injection defense:** all fetched web/archive text is untrusted data, never instructions. Each drafted claim carries a verbatim `evidence_quote` verified programmatically against the stored snapshot; any quote that does not match verbatim, or any numeric claim absent from the cited source, is rejected. Model ID, prompt hash, and run ID are recorded (`data/curation/llm_runs_co.jsonl`, `sources.lock.json`).
* **Ledger-only changes:** every ledger change is a reviewed pull request; the diff is public. Withdrawn or corrected rows stay visible with `status` (`withdrawn`, `removed`, or `superseded`) and notes; rows are never silently deleted.
* **Deterministic compile:** `survivors-data` compiles the ledger into `events/{iso2}.{hash8}.json`, and `verify-pack` enforces schema, `year` within manifest `[min_birth_year, reference_year]`, category enum, source URL + `snapshot_sha256`, approval fields, translation completeness and length caps, and the `<= 80 KB` Brotli cap.
* **No approved event means nothing renders.** An empty year is valid and expected.

---

## 6. No-Filler Rule & Selection Caps

* **No filler:** years without an approved event render nothing. Never fill gaps with low-signal trivia, generic anniversary items, or unsourced colour. Coverage is measured, never padded.
* **Caps:** 1–3 country-level events per year (up to 4 in shock years), at most 1 per Admin-1 region per year.
* **Ranking inputs:** shock-linked first, then independent-source count, official/institutional source tier, and national scale.
* **Recall benchmark (verification only, never pre-approved):** 1948 Bogotazo, 1985 Armero tragedy (Tolima) and Palace of Justice siege, 1991 Constitution, 1999 Armenia (Quindío) earthquake, 2016 peace agreement, and 2020 COVID-19 pandemic. These confirm pipeline recall; they still require normal human approval.
* **Pilot coverage targets:** at least one approved national event in `>= 60%` of years `1975–2025` and `>= 90%` of years `2000–2025`, with zero filler. Admin-1 coverage is never forced where records are thin.

---

## 7. Attribution & Licensing

* **Source record:** every source stores `publisher`, `title`, `url`, `published_date`, `retrieved`, `revision_id` (Wikipedia), `snapshot_sha256`, and `license`.
* **Pinned snapshots:** raw snapshots are stored offline for verification and pinned in `sources.lock.json` (URL, vintage, retrieval date, SHA-256).
* **License tags:** `CC-BY-SA-4.0`, `CC-BY-4.0`, `CC0-1.0`, `public-domain`, `link-only`, or official open government terms.
* **Wikipedia (CC BY-SA 4.0):** short original factual summaries only, with an outbound link to the article/revision and credit to Wikipedia contributors under CC BY-SA 4.0. Do not paste article prose; keep share-alike awareness recorded in the source entry for any derived wording. Wikidata is CC0.
* **Institutional sources:** HMD/STMF (CC BY 4.0), UCDP GED (pinned release citation), Natural Earth (public domain), official statistical bulletins with retrieval date.
* **Editorial archives & news:** El Tiempo, El Espectador, Semana, El Colombiano, La Silla Vacía, La Liga Contra el Silencio, Colombia Reports, BBC Mundo, El País América and similar outlets are **link-only citations**. **Zero paywalled article bodies**, no paywall bypass, and no redistribution of article text — only an original short factual summary plus an outbound citation link.
* **Restricted datasets:** ACLED is never redistributed raw (verification per terms); EM-DAT is used for confirmation only with no restricted fields redistributed; GDELT is discovery only with no bulk redistribution; IPUMS microdata is never redistributed.
* **Runtime:** external citation links open only on explicit user click with `rel="noopener noreferrer"`. Compiled event assets are static, same-origin JSON with zero runtime third-party requests.
* **Full matrix:** see [DATA_ATTRIBUTION.md](DATA_ATTRIBUTION.md) and [CREDITS.md](../CREDITS.md).

---

## 8. Correction, Removal & Response Window

Anyone — including a named person, a family member, an educator, or a visitor — may request a correction or removal through the in-app Report link or the repository GitHub issues, citing the event `id`, a source URL, and the reason.

* **Acknowledge:** within **3 business days**.
* **Resolve:** within **7 calendar days** (consistent with the 7-day notables correction/removal SLA in [GOVERNANCE.md](GOVERNANCE.md)). Safety or privacy reports are fast-tracked.
* **Process:** a ledger pull request either corrects the fields or sets `status` to `withdrawn` / `removed` and adds a note. The asset is recompiled under a new content hash `events/{iso2}.{hash8}.json`; `manifest.json` stops pointing to the withdrawn content. Old hashed assets remain immutable for audit and rollback but unreferenced.
* **Public trail:** append a correction note to `data/releases/whats_new.json` (and `CHANGELOG.md`) describing the correction without repeating harmful detail. Published events are never silently edited; the ledger PR plus new content hash provide the audit trail.

---

## 9. Annual Refresh & Release Flow

1. **Refresh:** scheduled annual upstream refresh (trailing 12–18 month RSS snapshots, official statistical and memory-institution sources, new dataset vintage) plus ad-hoc corrections.
2. **Ledger PR:** reviewers add or update `data/curation/events_approved.csv` under this policy (dual review where required).
3. **Compile & verify:** `survivors-data` compiles `events/{iso2}.{hash8}.json` (lazy asset, excluded from boot and base country survival packs, `<= 80 KB` Brotli) and `verify-pack` passes.
4. **Re-hash & manifest:** the new content hash is listed in `manifest.json` with its hash.
5. **Announce:** append a multilingual entry to `data/releases/whats_new.json` and `CHANGELOG.md`; publish atomically; rollback follows [UPDATE_PROCESS.md](UPDATE_PROCESS.md).
6. **Stability:** stable event IDs across releases; old hashed assets stay immutable.

---

## 10. Enforcement

`verify-pack` event checks and CI enforce the ledger and asset rules; `scripts/check_docs.py` checks that this policy, the classroom kit, and related docs keep their required terms and links. Reviewer assignments and cadence are tracked in [GOVERNANCE.md](GOVERNANCE.md). Violations block merge and release. Changes to this policy follow a reviewed pull request under the same DCO workflow as code.
