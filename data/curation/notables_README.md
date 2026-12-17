# Notables Curation: Candidate Queue & Human-Approval Ledger

Notable peers shown in the `21+` Shared Memory panel are **fail-closed**: nothing appears until a
human explicitly approves it in `data/curation/notables_approved.csv`.

## Files

| File | Purpose |
| :--- | :--- |
| `data/curation/notables_approved.csv` | Human-approval ledger: **98 approved rows** (owner review `ndres`, 2026-12-16: initial 20 + expanded 78); changes/removals follow the 7-day SLA. |
| `data/curation/notables_candidates.csv` | Review queue: 98 rows all `pending` (initial 20 + expanded batch of 78 from a second real Wikidata SPARQL snapshot 2026-12-16; `Q187447` Pablo Escobar permanently excluded). |
| `data/curation/notables_approved_pool.json` | Fail-closed compiled output of `compile-approved` for the 98 approved peers (zero cause-of-death fields/bytes, no thumbnails). |
| `data/curation/notables_README.md` | This schema, workflow and regeneration guide. |

## Fail-Closed Rules

1. **Explicit approval only:** a peer compiles only when the ledger has a row for its QID with
   `status=approved`, a non-empty `reviewer`, and a valid ISO `review_date` (`YYYY-MM-DD`).
   Missing, `pending`, `rejected`, blank-reviewer or blank/invalid-date rows never approve.
2. **Under-21 exclusion:** deceased peers with death age `< 21` are excluded by the queue loader
   and again by the compiler; cohorts younger than 21 are hidden by `survivors_core::notables`.
3. **Zero cause/manner of death:** the SPARQL loader reads only whitelisted binding names
   (`item`, `name`, `iso2`, `birth`, `death`, `gender`, `occupationLabel`/`occupation`, `admin1`,
   `coord`, `article`). `P509` (cause of death), `P1196` (manner of death), and cause text are
   never queried, stored, or serialized. `ApprovedNotablePeer` structurally has no such fields.
4. **No hotlinked thumbnails:** only `https://<lang>.wikipedia.org/wiki/...` article URLs are
   accepted; `upload.wikimedia.org` thumbnails, `Special:FilePath` links and non-Wikipedia URLs are
   rejected. The query does not fetch `P18`.
5. **Exclusion list:** `Q187447` (Pablo Escobar, Rionegro 1949–1993) is permanently excluded in
   `survivors_data::notables::EXCLUDED_QIDS` — never offered in the queue and never compiled even
   if a ledger row attempts to approve it. (`Q2374`, a video game QID used in an earlier fixture,
   is kept as an exclusion alias; real QID `Q187447` is the effective one.) Ledger `rejected` rows
   exclude any other candidate. The loader also skips occupations with violent/criminal/adult
   labels (`drug lord`, `criminal`, `partisan`, `guerrilla`, `pornographic`, `av idol`,
   `adult performer`, etc.) and the canonical SPARQL query filters `P106 wd:Q488111` (pornographic
   film actor).
6. **No auto-approval:** `candidate-queue` always writes `status=pending` with empty
   `reviewer`/`review_date`; `compile-approved` refuses candidate CSVs that contain non-pending rows.
7. **Balanced queue:** per country the selector targets equal living/deceased and female/non-female
   counts (2 picks = 1 living woman + 1 deceased man where the sample allows) and prefers distinct
   occupation fields. `P625` coordinates are parsed and Admin-1 tagging uses point-in-polygon
   boundaries when supplied, falling back to the cleaned Wikidata `P131` label.

## Ledger Schema (`notables_approved.csv`)

Header (exact, required):

```csv
qid,status,reviewer,review_date,notes
```

| Column | Rules |
| :--- | :--- |
| `qid` | Wikidata QID (`Q` + digits), unique per file. |
| `status` | `approved`, `rejected`, or `pending` (lowercase). |
| `reviewer` | Human reviewer name/handle; required for `approved`. |
| `review_date` | ISO date `YYYY-MM-DD`; required for `approved`. |
| `notes` | Optional editorial notes (quoted if they contain commas). Never contains cause of death. |

Example review decision (do **not** commit approvals without a named human reviewer):

```csv
Q274594,approved,reviewer-name,2026-12-16,Verified living Colombian politician
Q92892,rejected,reviewer-name,2026-12-16,Reviewer opted out sensitive death case
```

## Candidate Queue Schema (`notables_candidates.csv`)

```csv
qid,name,iso2,admin1_id,birth_year,death_year,gender,field,occupation,wikipedia_url,status,reviewer,review_date
```

- `admin1_id` is the point-in-polygon Admin-1 code when boundaries are supplied, otherwise the
  Wikidata `P131` label of the birthplace (may be empty or a foreign birthplace region — reviewers
  should verify regional metadata before approving).
- `gender` is `female`, `male`, or `other` (from `P21`); `field` is `arts`, `politics`,
  `science`, `sports`, or `other` (keyword-mapped from the occupation label).
- `death_year` is empty for living peers. All queue rows have `status=pending` and empty
  `reviewer`/`review_date`.

## Exact CLI Commands

Run from the repository root (or prefix with `cargo run -p survivors-data --`):

```bash
# Build the pending candidate CSV from a Wikidata SPARQL JSON result (file or stdin with `-`).
./target/debug/survivors-data notables candidate-queue <sparql_json_or_-> <out_csv> [--lockfile sources.lock.json] [--per-country 2]

# Compile only explicitly approved peers to JSON (no cause-of-death bytes).
./target/debug/survivors-data notables compile-approved data/curation/notables_approved.csv data/curation/notables_candidates.csv <out.json> [--lockfile sources.lock.json]
```

`--lockfile` supplies `DatasetVintage` (`reference_year`, `min_birth_year`) from `sources.lock.json`;
no date bounds are hardcoded. `--per-country` accepts `1..=8` (default `2`).

## Human Review Workflow & Removal SLA

1. **Initial review complete (2026-12-16):** the project owner (`ndres`) reviewed the initial
   20-entry queue (10 target countries × 2, living + deceased, gender/field balanced) and approved
   all 20 with **no exclusions**. **Expanded batch (2026-12-17):** 78 additional pending candidates
   were fetched from Wikidata SPARQL (8 per target country before deduplication against the initial
   78; reviewed and approved by the owner `ndres` on 2026-12-16 with no exclusions; all 98 are now
   approved in the ledger/pool). Note: `admin1_id` values remain the unreviewed Wikidata `P131`
   fallback (some are foreign birthplaces or empty) and some multi-occupation peers have arbitrary
   field buckets; corrections/removals follow the 7-day SLA.
2. Ledger rows are recorded in `data/curation/notables_approved.csv` with reviewer `ndres`, date
   `2026-12-16`, and fail-closed compiler output is in `data/curation/notables_approved_pool.json`.
   Future additions/removals need one ledger row per candidate (`approved` or `rejected`).
3. Run `compile-approved` and review the resulting JSON diff before committing. Never approve a
   candidate who is under 21, whose death age is under 21, or whose inclusion could cause victim
   or reputational harm.
4. **Correction/removal (7-day SLA):** per [governance/GOVERNANCE.md](../../governance/GOVERNANCE.md),
   any living person, family member, or visitor can request correction or removal via the in-app
   Report link or a GitHub issue; maintainers acknowledge within 3 business days and resolve within
   7 days. To remove a peer, change its ledger row to `rejected` (or delete the row) and recompile;
   do not wait for the next scheduled refresh.

## Regenerating the Initial Queue (Wikidata SPARQL)

The queue was generated on 2026-12-16 from `query.wikidata.org` using one bounded per-country
query (`survivors_data::notables::sparql::build_country_query(iso2, 1935, 2005, 80)`, plus extra
`P570`-required queries for CO/US/CA/JP/SE to include deceased peers, and a US `VALUES ?occupation`
query for field diversity), merging `results.bindings` into one SPARQL JSON file and running
`candidate-queue --per-country 2`. Target countries and QIDs:
`CO=Q739`, `BR=Q155`, `MX=Q96`, `AR=Q414`, `ES=Q29`, `US=Q30`, `CA=Q16`, `FR=Q142`, `SE=Q34`,
`JP=Q17`.

```bash
curl -sS -A "SurvivorsCuration/0.1 (https://github.com/Ruta-Astuta/survivors)" \
  --get https://query.wikidata.org/sparql \
  --data-urlencode format=json \
  --data-urlencode "query@country.rq" > country.json
```

Query template (replace `{iso2}`, `{country_qid}`, year bounds and limit):

```sparql
SELECT ?item ?name ?birth ?death ?gender ?occupationLabel ?admin1 ?coord ?article ?iso2 WHERE {
  BIND("{iso2}" AS ?iso2)
  ?item wdt:P31 wd:Q5; wdt:P27 wd:{country_qid}; wdt:P569 ?birth; wdt:P106 ?occupation.
  FILTER(?item NOT IN (wd:Q187447, wd:Q2374))
  FILTER NOT EXISTS { ?item wdt:P106 wd:Q488111. }
  FILTER(YEAR(?birth) >= 1935 && YEAR(?birth) <= 2005)
  OPTIONAL { ?item wdt:P570 ?death. }
  OPTIONAL { ?item wdt:P21 ?gender. }
  OPTIONAL {
    ?item wdt:P19 ?birthPlace.
    OPTIONAL { ?birthPlace wdt:P625 ?coord. }
    OPTIONAL { ?birthPlace wdt:P131 ?admin1Entity. ?admin1Entity rdfs:label ?admin1. FILTER(LANG(?admin1) = "en") }
  }
  OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://es.wikipedia.org/>. }
  OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>. }
  OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://pt.wikipedia.org/>. }
  OPTIONAL { ?item rdfs:label ?name. FILTER(LANG(?name) = "en") }
  OPTIONAL { ?occupation rdfs:label ?occupationLabel. FILTER(LANG(?occupationLabel) = "en") }
}
LIMIT 80
```

Use direct `rdfs:label` filters rather than `SERVICE wikibase:label` for bounded `LIMIT` queries;
the label service timed out on large countries. Wikidata data is CC0; linked Wikipedia articles are
CC BY-SA 4.0 (see `CREDITS.md` and `governance/DATA_ATTRIBUTION.md`). P509/P1196 are intentionally
absent from the query.

## Known Limitations

- No Admin-1 boundary geometry bundle is checked in yet, so the CLI currently tags `admin1_id`
  from the `P131` fallback; the point-in-polygon resolver is implemented and tested but uses
  boundary data only when supplied programmatically.
- Wikidata labels are English-only in the query; names/occupations without an English label fall
  back or are skipped fail-closed. The `P131` label can reflect a birthplace outside the country.
- SPARQL samples are bounded (80 rows per country, plus targeted deceased queries); this is a lean
  initial review queue, not an exhaustive list of all notable people per country.
