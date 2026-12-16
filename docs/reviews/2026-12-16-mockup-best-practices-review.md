# Survivors: Fast Mockup, Best Practices & Plan-Hardening Review

**Date:** 2026-12-16
**Reviewed:**
- `docs/specs/2026-12-16-survivors-design-rev2.md` (design spec, Rev 2)
- `docs/plans/2026-12-16-survivors-implementation-plan.md` (implementation plan)
- Cross-checked against `docs/reviews/2026-12-16-fresh-eyes-review.md`, `docs/specs/2026-12-15-survivors-design.md`, and both Spanish proposals.

**Status:** Proposal only. Neither the spec nor the plan has been edited; each item names the location and the proposed replacement.

---

## Verdict

Keep the core: the question, the Lexis-diagonal cohort method, proportions first with integer ranges, per-cell provenance and the coverage stripe, comparison as the main interaction, the `#fragment` Family View, static-first hosting with no accounts, `verify-pack`, and the human-approved notables gate.

Two things hold the plan back:

1. **The order is upside down.** Waves 0–2 (Tasks 0–7) build the template, custom `xtask`, Kani proofs, a 7-source Digital Twin, three native CLIs and share cards before any browser view exists (Task 8) and before any *real* data source is downloaded and parsed. The three riskiest assumptions — do older adults understand and welcome the experience? do real official sources yield clean regional numbers? is the copy and the name right? — are untouched by all of that work.
2. **Process before product.** A 7-crate workspace, bounded model checking, a bespoke invariant checker, clone detection, blind multi-agent review, worktree leasing and machine-specific paths are cheap to write in a plan and expensive to own. Several of them (hand-rolled CLI parsing instead of `clap`, bounded model checking for trivial arithmetic, a nightly-only formal toolchain) are not best practice here; they are extra code and CI to maintain for one maintainer.

**In one line:** spend 2–4 days on a disposable HTML mockup with one real computed data slice, re-sequence the Rust work into thin vertical slices, trim the bespoke tooling, and close the concrete gaps in Part 4.

---

## 1. Fast Mockup First (new Phase 0)

### 1.1 Why a mockup before Task 0

- Iterating layout, copy, dot rendering and tone in a single HTML file takes seconds; the same loop in Leptos + Trunk + WASM + strict lints takes minutes and commits you to Rust patterns you might discard.
- The fresh-eyes review's biggest open questions (default 100 vs. 1,000 dots, tone and grief wording, name, receiver flow, which comparison matters) are **usability questions**, not engineering questions. They need a clickable artifact in front of people, not a data pipeline.
- A mockup plus a real-data slice directly tests whether the core claim is credible before building the machinery around it. It also permanently retires the discredited "727,000 born in Antioquia" example.
- The mockup doubles as the artifact for recruiting demographer reviewers and the 5-teacher pilot, which the 6-month plan currently leaves until after the build.

### 1.2 What to build

A throwaway prototype in `prototype/` at the repo root, outside the Cargo workspace and exempt from all Rust gates:

- `prototype/index.html`, `mockup.css`, `mockup.js`, `data.js` — no framework, no build step, no dependencies; serve with `python3 -m http.server -d prototype 8080` (this machine has no Node). Keep the JS small enough that a non-programmer can follow it.
- Screens / states (only interactions that answer a question; everything else static):
  1. **Landing:** birth-year slider (1926–2026), visible "Type your birthplace" search, and a small stylized map (10 supported countries highlighted; 1–2 drill into regions, the rest open a stub request sheet). Moving the slider recolours the supported countries.
  2. **Cohort view:** headline as integer range per 1,000, dot crowd with 100/1,000 toggle, half-tone uncertain dots plus legend, timeline scrubber, coverage stripe beneath it, uncertainty band drawn separately from the lifespan span, 2–3 sourced shock markers, provenance popover, explicit "as of 2026 edition" disclosure, difference-only comparison wording.
  3. **Compare:** one-gesture switcher for same year/another place, same place 30 years earlier, and benchmark country; side-by-side crowds; gap shown only when bands do not overlap.
  4. **Family View:** up to 6 rows of label + year + place; relabelable warm dot (`Tú` → `Mamá`); share link generated in `#fragment`; a static mock of the WhatsApp preview card.
  5. **Notables rail:** hidden below 21 with one calm line; at 21+ shows living and deceased peers with medallions, regional badge, Wikipedia link and a (non-functional) Report button; zero cause of death.
  6. **Modes and viewport:** Paper Light default, dark toggle, Projector Mode, 390 px mobile layout, `prefers-reduced-motion` state.
  7. **Copy variants switch** (hidden `?variants=1` or console flag): headline voice options for testing — e.g., third person *"De cada 1.000 personas nacidas en…"* vs. first person plural *"De cada 1.000 que nacimos en…"*; name candidates.

### 1.3 Data in the mockup (zero invented numbers)

- Compute **one small real slice** with a checked-in stdlib Python script (`prototype/compute_sample.py` → emits `data.js`). Suggested minimal scope: one country's national single-year life tables (e.g., UN WPP 2024, publicly downloadable) for two birth years (e.g., 1950 and 1990) yielding `S(c, a)` on the cohort diagonal. Add one Tier-1 Admin-1 region only if a public table can be read in under an hour.
- Record in `prototype/SOURCES.md`: source URL, dataset vintage, retrieval date, SHA-256 of the input file, and the exact formula used.
- Show a persistent banner: *"Prototipo de prueba — cifras calculadas de [fuente], pendientes de validación."*
- If the real computation is not ready when the mockup is needed, use placeholder ranges written as `entre A y B de cada 1.000` (letters, not digits). Never type illustrative digits that look real.

### 1.4 Test it with people before writing Rust

- **Participants:** 8–10 people, at least half aged 60+, across at least CO/BR/MX/ES/US; plus the 5 pilot teachers.
- **Tasks:** find your birthplace without help; say in your own words what the range means; switch 100 ↔ 1,000 and say which feels calmer; scrub the timeline and explain what it shows; compare two regions and explain the gap; add a family member and share the link; react to the notables rail; find sources/provenance.
- **Questions:** emotional response (curiosity, gratitude, discomfort); what they would send on WhatsApp and what the preview must show; grief-sensitive wording and relabeling; the name test (Survivors / Sobrevivientes / Seguimos aquí / Los de mi año / Mi generación).
- **Record:** time on task, help needed, misreadings of half-tone/uncertainty, verbatim quotes, and decisions in `docs/reviews/2026-12-XX-mockup-findings.md`.

### 1.5 Exit criteria (what the mockup must settle)

- Default dot count and layout (100 vs. 1,000; mobile vs. desktop).
- Headline wording and voice; grief-sensitive copy; shortlist for the name.
- Which features are truly v1: Family View, comparisons, notables, projector mode.
- Whether search beside the map works for older adults.
- Visual tokens: Paper Light palette, type scale, typeface candidate.
- Go/no-go: if most older testers find it distressing more than illuminating, revise the concept before Task 0.

### 1.6 Where this goes in the documents

- **Spec:** add a new §1.3 "Prototype Gate (Phase 0)" after §1.2; add one sentence in §1.1 that the v1 scope below is confirmed by Phase 0 findings; note in §5 that usability evidence precedes engineering verification.
- **Plan:** add a new "Task M — Disposable Mockup & Usability Gate" before Task 0 in Wave 0; put `prototype/` in a "not shipped / excluded from workspace, lints and xtask" line under Global Constraints; update the Wave DAG; replace Task 11's assumption that usability testing comes after the browser audit.

---

## 2. Implementation-Plan Changes (Best Practices)

| # | Where | Issue | Proposed change |
| :--- | :--- | :--- | :--- |
| P1 | Wave DAG, Tasks 0–11 | Layers built bottom-up; first user-visible result is Task 8 | Re-sequence into vertical slices: **Phase 0** mockup → **S1 walking skeleton** (1–2 crates, real national data for one country, one deployable URL) → **S2 real data** (10 national curves + validation report v0) → **S3 validated Admin-1 regions + page routes/share cards** → **S4 comparisons, Family View, i18n, projector, a11y** → **S5 notables pool, dataset DOI, classroom kit, governance, release**. Start notables curation and classroom/governance docs in parallel because human review is the bottleneck. |
| P2 | `File Structure`, Tasks 1–9 | Seven crates from day one for a static site | Start with three: `survivors-core` (L0 pure math/types), `survivors-data` (L1 native: ingest, validation, notables module, share-card bin), `survivors-web` (L2 WASM). Split into the current 7 crates only when one of them actually hurts to change. Adding crates later is cheap; owning seven manifests, lints and inter-crate fixtures before the first feature is not. |
| P3 | P0 template §2, Layer 4; Tasks 0, 1, 10 | Kani proofs, PMD CPD, prune-tests, custom `xtask` on arithmetic that proptest already covers | v1 CI = `cargo fmt --check`, `cargo clippy -D warnings`, `cargo nextest`, release `trunk build`, and a ~20-line Brotli size check script. `cargo deny` from the start (cheap). Drop Kani, PMD, prune-tests and custom invariant checks until a real defect justifies them. Keep proptest and golden checks against HMD tables — those are what actually catch math bugs. |
| P4 | P0 template §4 "Parallel Agent Work"; Required Skills table; Global Constraint `GATE-15` | `git-mq`, `epicenter`, `superpowers-optimized:*`, "redacted blind code-reviewer/red-team", `Model: "flash"` baked into the contributor plan | Keep contributor workflow standard: branch → PR → GitHub Actions → review → squash merge. Move all agent/harness orchestration into an optional local `AGENTS.md` appendix. An outside contributor must never need a personal tool to land a PR. Remove model names and skill names from project docs. |
| P5 | Global Constraint `GATE-01`; P0 template §1 | Banning `clap` and `ureq` for native CLIs forces hand-rolled parsing and pushes toward an obscure runtime (`asupersync`) | Keep the lean ban only for `cohort-web` (where it protects WASM size). For native L1 CLIs allow `clap` (or `lexopt`) and one maintained blocking HTTP client (`ureq`). Custom argument parsing and exotic runtimes are more defect and supply-chain risk than the crates they avoid. |
| P6 | All tasks; Task 11 Step 3 | No task actually downloads and parses a real upstream file; the twin fixtures are toy samples; live work appears as a single step at the end | Add a **real-data spike in Phase 0/S1**: download one public WPP or HMD file, parse one country national table, compute one cohort curve, compare against HMD `bltcoh_1x1`, and write `validation_report_v0.md` for that country. Real quirks (layout, missing cells, revised vintages) belong in fixtures *after* the adapters exist. Budget the 10-country real ingestion explicitly: per-country source list, parser, regional gaps, validation. |
| P7 | Tasks 0–4, File Structure | Absolute machine paths (`<home>/Downloads/survivors`, `<home>/Documents/proye/ruta-astuta-rust-template`) | Use repo-relative paths. Mention the template repo by name/URL as "copy the scaffolding from", not as a hard-coded local path. |
| P8 | Task 0 Step 2 item 8; missing deployment task | CI runs checks but nothing deploys; hosting target is never chosen | Add a deploy workflow: Cloudflare Pages production on `main`, a preview URL on every PR (huge for usability testing and demographer review). Define `_headers` (CSP, `Referrer-Policy`, immutable caching for hashed assets), `_redirects` (root locale redirect, SPA fallback), `sitemap.xml`, `hreflang`. Pin the Rust toolchain version and Trunk version; commit `Cargo.lock`. |
| P9 | Tasks (all) | No effort estimates, no definition of done, no named human reviewers | Add per-task: estimate, deliverable URL or artifact, and DoD (tests + docs/credits + preview + zero new warnings). Add a small human-effort table (demographer review, copy/grief review, translations, notables sign-off, teacher pilot). A skeptic will ask what this costs in time and who is responsible. |
| P10 | Task 11 Step 2 | Browser audit by an agent subagent is the only end-user verification | Treat the agent check as a smoke test, not the evidence. The evidence is Phase 0 sessions + teacher pilot + demographer review; add them as explicit plan steps with outputs and dates. |

### Proposed wave order (replaces the current diagram)

```text
Wave 0a (2–4 days):  Task M  Disposable HTML mockup + one real data slice + 8–10 sessions + teacher preview
                         │  decisions: default dots, copy/voice, name shortlist, v1 feature set
Wave 0b (~1 week):   Task 0  Minimal workspace (3 crates) + CI + Cloudflare Pages preview deploy
                     Task 1  Walking skeleton: real national curve for 1 country, 1 route, Canvas2D crowd, timeline
                         │  shareable real URL for demographer & teacher feedback
Wave 1 (parallel):   Task 2  Real data pipeline: 10 national curves (WPP/HMD/LAMBdA/HLTDB), validation v0, sources.lock.json
                     Task A  Notables candidate queue + human approval ledger (long lead time — start early)
                     Task B  Governance, credits, classroom kit drafts
Wave 2:              Task 3  Validated Admin-1 regions + verify-pack + real path routes + share-card generator
Wave 3:              Task 4  Comparisons, Family View (#fragment), ES/PT/EN copy, Projector Mode, a11y audit
Wave 4:              Task 5  Public dataset v1 (CSV + CITATION.cff), What's New, analytics/feedback decision, release checks
                     Task 6  Browser smoke checks (desktop/mobile/projector) + final validation report
```

---

## 3. Design-Spec Changes (Best Practices & Consistency)

| # | Where (Rev 2) | Issue | Proposed change |
| :--- | :--- | :--- | :--- |
| D1 | Header, §1.1, §2.1 ("WPP 2024", "estimates end in 2023", "2024–2026 projections"), code/tests hardcoding 1926–2026 | Dataset vintages and year boundaries are hardcoded in prose, tests and types | Make vintage metadata first-class in the manifest: `wpp_vintage`, `estimates_end_year`, `projection_years`, `reference_year`, `min_birth_year`. Generate disclosures, `CellSource::UnProjection` tagging and tests from that metadata. Verify before pulling whether a newer WPP revision has superseded 2024 (today is Dec 2026); record the exact vintage in the pack manifest and validation report. |
| D2 | §1.1 headline ("still here today"), §2.1 | "Today" is ambiguous for a static annual dataset; age convention is unstated | Define the reference date and age convention (e.g., "as of mid-2026 edition; age reached in the reference year") in one sentence. Display "Datos a 2026" / "Data as of 2026" near the headline. State that the site does not change between data releases. |
| D3 | §1.1 "Cookieless Impact Measurement", "upvote/notify me", "Report" button, end-of-visit prompts vs. §1.2 "Zero Runtime Backend", "CUT cohort-api"; plan `feedback_prompt.rs` | **Contradiction:** zero backend, but the UI collects analytics, feedback, emails and reports | Pick one and write it in the spec: (a) purely static with outbound links to a GitHub issue template / hosted form (no email capture), or (b) static site + named third-party privacy-friendly services configured at build time. List every network endpoint the shipped page may call; add a public privacy page; cut email "notify me" unless a documented processor exists. |
| D4 | §1.1 "validation clears the quality bar", §1.1 "verified birth-registration quality", §2.1 validation gate | Only HMD countries have a numeric accuracy bar; regional bar and `birth_data_reliable` are undefined | Pre-register numbers before coding: non-HMD national tolerance against census/intercensal ratios; Admin-1 tolerance and minimum coverage; explicit rule for `birth_data_reliable` (threshold + source). Emit machine-readable `validation.json` next to the Markdown report and publish both with every release. |
| D5 | §1.1 accessibility bullet, §2.1 visuals | Accessibility is named but not specified; canvas has no text alternative | State **WCAG 2.2 AA** as the target. Require for the dot crowd: an accessible text/table alternative, keyboard-operable timeline, visible focus, ≥ 44 px touch targets, contrast checks, reduced-motion static state. Consider an open high-legibility typeface (e.g., Atkinson Hyperlegible) if the license is verified. |
| D6 | §1.1 i18n, route scheme | Locale variants, number formatting, root redirect, hreflang and sitemap are unspecified | Decide `es-419` vs `es-ES` and `pt-BR` vs `pt-PT` (or a single neutral variant each); root `/` redirects by `Accept-Language` with a static `/es` fallback; one shared number formatter (`1.000` es/pt vs `1,000` en); copy keys use `{n}` placeholders, not literal "1,000"; add `canonical`, `hreflang`, `sitemap.xml`. |
| D7 | §1.1 privacy, Family View | Privacy promises need concrete invariants; `#fragment` is described as private by construction | Add: shipped pages make **no third-party requests** (self-host fonts; no embeds); CSP and `Referrer-Policy` headers; state that a `#fragment` link is readable by anyone who has the link (not encryption), cap its length, version its encoding (`#f=v1&…`); name the measurement tool or say "none" and add `PRIVACY.md`. |
| D8 | §1.1, §2.2 notables | ~6,000 human approvals with no time budget; only a "Report" button for problems | Define a correction/removal request path with response window for both living and deceased people (report button + documented process in governance). Cut the launch pool to a realistic curated size (e.g., ~1–2 per country/birth year, scaling later) and publish the human-review hours and sign-off person. |
| D9 | §1.1 share cards; fresh-eyes §2.4 | ~30,000 routes × 2 PNG aspect ratios (~60k images) with no build-budget or generation method | Pre-render static HTML for all routes (cheap). Generate PNGs either in CI with a measured time/disk budget or on demand behind a CDN cache (e.g., edge function); fall back to a per-country generic card if the budget is exceeded. Specify how the WASM app boots on pre-rendered paths (`_redirects` fallback) and the receiver banner. |
| D10 | §4.3 two-tier binary packs, §1.2 cut premature wire optimization | Custom `u16` delta + `postcard` + shared-arc codec still arrives before any user sees a page | Add user-facing performance budgets: LCP ≤ 2.0 s on mid-tier mobile, initial compressed transfer ≤ 150 KB, CLS < 0.05, INP < 200 ms. For the first working version, ship plain JSON/GeoJSON (compressed by the CDN) and adopt the binary codec only if measurement misses the budget. Remove dual code paths; measure first. |
| D11 | §2.1 α-Coda smoothing, §1.1 lifespan dispersion | Specialized math not needed to answer the core question; hard for reviewers to verify | Confirm with a demographer advisor whether v1 needs α-Coda 85+ smoothing and IQR dispersion, or whether standard published life-table closing methods and a simple age marker suffice. Defer opaque extras to v1.x; every displayed calculation should be explainable in the methods note. |
| D12 | Header/§3 hosting mentions; §4.4 CDN edge | "Cloudflare Pages / GitHub Pages" left undecided; GitHub Pages cannot set custom headers | Pick one target in the spec (Cloudflare Pages recommended: `_headers`, `_redirects`, PR previews, Brotli). Document caching policy, headers, and atomic rollback via the content-addressed manifest. |
| D13 | `2026-12-15-survivors-design.md`, `2026-12-15-propuesta-revisora-es.md` | Superseded docs still say "Draft for User Review" and contain cut features (pins, worker, cohort-api, Open Collective) | Add a `SUPERSEDED by …` banner at the top of both v1 documents so no reader or agent picks up stale requirements. |

---

## 4. Other Changes to Make the Plan More Solid

### 4.1 Risk register (add to plan)

| Risk | Early signal | Mitigation |
| :--- | :--- | :--- |
| Real regional data is harder/missing (birth counts by Admin-1 before 1980, portal access, anti-bot, format drift) | Real-data spike in Phase 0/S1 | Release national first; publish only validated regions; keep a per-country source dossier with checksums. |
| Upstream vintage changes (new WPP revision, HMD updates) | Release check | Vintage metadata (D1) + `sources.lock.json` pinned per release; never silently re-pull. |
| Redistribution/license terms conflict with open dataset (IPUMS aggregates, LAMBdA, NSO portals, `{censobr}`) | License audit during S2 | Verify and tabulate terms per source in `DATA_ATTRIBUTION.md` before ingesting; publish derived tables only where allowed. |
| Human bottlenecks: notables review, translations, grief/copy review, demographer sign-off | Reviewer availability before Wave 1 | Smaller launch notables pool (D8); schedule reviewers early; budget hours explicitly. |
| Bus factor: one maintainer owns domain, DNS, CDN, GitHub org, sponsor account | Before public launch | Two admins for every account; shared password manager; documented recovery in `governance/ACCESS_AND_CONTINUITY.md`. |
| Measurement contradiction (no backend but impact goals and stop criteria) | Phase 0 decision | Choose privacy-friendly analytics + hosted form or explicitly drop measurement from v1; list endpoints (D3). |
| Name/trademark conflict | Usability sessions | Test names in Phase 0; check domain/handle/trademark before any branding spend. |
| Scope creep resurrecting pins, workers or edge optimizations | Any new feature request | Keep the cut list in spec §1.2; changes require a written decision record. |

### 4.2 People, effort and accountability

Add a small table to the plan or `governance/GOVERNANCE.md`: role (lead maintainer, demographer advisor, copy/grief reviewer, teacher pilot lead, translators, notables reviewers), commitment in hours/days, and a named person where known. The fresh-eyes review already warned that a skeptic will ask about build cost and time commitment; the current docs never state either. Placeholders must be visibly marked `TODO — assign before circulation` in `README.md` and `OPEN_SOURCE_RELEASE_CHECKLIST.md`.

### 4.3 Documentation hygiene and decision records

- Add `docs/adr/` with short Architecture Decision Records for choices expected to change: stack (Rust/WASM vs. static HTML first), pack format (JSON vs. binary), hosting target, analytics/feedback services, notables pool policy. One page each; supersede, don't rewrite.
- Keep a single source of truth for numbers: size budgets, years and thresholds should live in one file/constant and be referenced — not restated in four docs that drift.
- Use DCO sign-off (`Signed-off-by`) in `CONTRIBUTING.md`; no CLA. Add `good first issue` labels and a "how to run tests without special tools" section.
- Add `PRIVACY.md` (public-facing) once D3 is decided.

### 4.4 Release and rollback

The content-addressed manifest already allows atomic rollback; write the 5-line rollback procedure into `governance/UPDATE_PROCESS.md` (restore previous `manifest.json` and pack set; old hashed files stay immutable on the CDN) and add a `sources.lock.json` with source URL, vintage, retrieval date and SHA-256 for every release.

---

## 5. Concrete Edit Map

| Document | Section | Edit | Priority |
| :--- | :--- | :--- | :--- |
| Spec Rev 2 | after §1.2 | Add §1.3 Prototype Gate (Phase 0): scope, data rule, sessions, decisions | P0 |
| Spec Rev 2 | §1.1 vs §1.2 | Resolve zero-backend contradiction; list allowed endpoints (D3) | P0 |
| Spec Rev 2 | Header, §1.1, §2.1 | Replace hardcoded vintages/years with manifest metadata; add as-of date and age convention (D1, D2) | P0 |
| Spec Rev 2 | §1.1, §2.1 | Define validation bars for non-HMD countries and Admin-1; rule for `birth_data_reliable`; `validation.json` (D4) | P1 |
| Spec Rev 2 | §1.1, §2.2 | Notables launch pool size, removal/correction path, review hours (D8) | P1 |
| Spec Rev 2 | §1.1, §3, §5 | WCAG 2.2 AA requirements + canvas fallback; ES/PT/EN locale and URL rules; performance budgets; hosting target; mark v1 docs superseded (D5, D6, D10, D12, D13) | P1 |
| Spec Rev 2 | §2.1, §4.3 | Confirm/defer α-Coda and IQR dispersion; defer binary codec until measured (D10, D11) | P2 |
| Plan | before Task 0 | Add Task M (mockup + real-data slice + sessions), update Wave DAG | P0 |
| Plan | Global Constraints | Exempt `prototype/`; thin CI; relax `GATE-01` for native CLIs; move bespoke agent process to optional appendix (P3–P5) | P1 |
| Plan | Tasks 0–10 | Merge to 3 crates for walking skeleton; re-sequence into S1–S5; add real-data milestone and per-task effort/DoD; relative paths; deploy previews (P1, P2, P6, P7, P8, P9) | P0/P1 |
| Plan | Task 11 | Replace "ready for usability testing" with evidence already gathered in Phase 0; agent browser check becomes smoke test (P10) | P1 |
| Both | throughout | Remove machine-specific paths, subagent/model/skill names, and personal tooling names | P1 |

### If you only apply five changes

1. Add Task M: disposable HTML mockup + one real computed data slice + 8–10 usability sessions before Task 0.
2. Re-sequence the build into a walking skeleton with a deploy preview and real national data for one country, then the 10-country real pipeline.
3. Resolve the zero-backend contradiction and list every endpoint the site may call.
4. Make data vintages, reference date, and validation bars explicit and metadata-driven.
5. Trim v1 engineering to standard Rust tooling: 3 crates, proptest + golden checks, plain GitHub Actions CI; defer Kani, PMD, custom xtask checks, the 7-crate split and the binary codec.
