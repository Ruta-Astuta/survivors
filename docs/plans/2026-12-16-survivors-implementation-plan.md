# Survivors Implementation Plan (Rev 2 — Vertical-Slice & Phase 0 First)

**Goal:** Validate usability, tone, early usage signals, and one real computed demographic slice in a disposable Phase 0 prototype first, then ship a lean 3-crate pure-Rust (`Leptos` WASM) web app featuring an extensible `widget-creator` (including personalized guess-before-reveal cohort cards), cookieless early product monitoring, real 10-country + validated Admin-1 data pipeline, human-curated notables, pre-rendered WhatsApp/OG share cards, and citable open dataset on Cloudflare Pages.

**Architecture:** Disposable `prototype/` (Phase 0, outside Cargo) followed by a 3-crate acyclic Rust 2024 workspace (`L0 survivors-core` → `L1 survivors-data` → `L2 survivors-web`) with `#![forbid(unsafe_code)]`, CDN-Brotli JSON first (binary codec only if measured budgets fail), real-seeded offline `SourceTransport` Digital Twin inside `survivors-data::twin`, and Cloudflare Pages PR previews + production hosting.

**Tech Stack:** Phase 0: static HTML/CSS/JS + Python 3 stdlib (`python3 -m http.server`). Production: Rust Edition 2024 (pinned stable + `wasm32-unknown-unknown`, committed `Cargo.lock`), `Leptos` CSR (`Trunk`), main-thread `Canvas2D` + SVG, `clap` + `ureq` (native `survivors-data` only), `resvg`, `proptest`, `cargo-nextest`, `cargo-deny`, GitHub Actions, Cloudflare Pages (`_headers`, `_redirects`), and `rscr` strictly for NSO portals lacking official APIs/bulk CSVs.

**Spec:** [docs/specs/2026-12-16-survivors-design-rev2.md](../specs/2026-12-16-survivors-design-rev2.md)

**Assumptions:**
* Assumes Phase 0 usability testing (8–10 people, half 60+, plus 5 teachers) completes and passes go/no-go before Wave 0b Rust build starts — will NOT lock final branding or dot defaults before Phase 0 findings.
* Assumes Cloudflare Pages / Workers Static Assets (`_headers`, `_redirects`, PR previews, Edge Traffic Analytics, R2 for pre-rendered PNG share cards) is the `$0/mo` deployment target — will NOT work on GitHub Pages for production without losing custom security headers, `no-transform`, and R2-backed dynamic OG HTML.
* Assumes strictly zero third-party network requests on normal page load (Cloudflare Web Analytics `beacon.min.js` stays disabled; feedback opens external pre-filled GitHub Issue / Copy JSON / Download JSON strictly on explicit user click).

---

## Global Constraints

* **`prototype/` Exemption:** `prototype/` lives outside the Cargo workspace, is exempt from Rust lints/CI, and is never deployed to production.
* **`#![forbid(unsafe_code)]`** across all 3 workspace crates; zero `unwrap()`/`expect()`/`panic!()`/`todo!()` in committed library/app code.
* **Lean Dependency Discipline:** `survivors-core` (`L0`) is 100% pure (zero I/O, HTTP, DOM, `leptos`, `web-sys`). `survivors-web` (`L2`) bans `tokio`, `reqwest`, `hyper`, and heavy formatting/compression crates. Native `survivors-data` (`L1`) allows standard `clap`/`lexopt` and blocking `ureq`.
* **Standard Public Contributor Workflow:** `branch → PR → GitHub Actions → review → squash merge` with DCO `Signed-off-by` (no CLA, no personal tooling required). Optional local AI-agent workflows (`git-mq`, parallel worktrees, blind review) live strictly in an optional `AGENTS.md` appendix.
* **Single Source of Truth for Constants:** Vintage metadata (`DatasetVintage`), validation bars, and performance budgets (`LCP <= 2.0s`, `initial transfer <= 150 KB`, `survivors_web.wasm.br <= 300 KB`, `CLS < 0.05`, `INP < 200ms`) live in one canonical config/struct rather than drifting across prose.
* **Zero Invented Numbers & Proportions First:** Every shown figure comes from the verified pipeline (or uses letters `entre A y B` when uncomputed); zero decimals; headcounts only when `birth_data_reliable == true`.
* **Fail-Closed Notables, Widget Safety & Privacy:** Zero unapproved notables, zero cause/manner of death, hidden `< 21`, living + deceased peers, 7-day removal SLA, self-hosted fonts, strict CSP & `Referrer-Policy` (`frame-ancestors *` scoped strictly to `/w/*` widget embed routes), versioned length-capped `#f=v1&…` Family View and `#w=v1&…` Widget Creator payloads (plain-text sanitized, zero PII sent to servers), and strictly allowlisted coarse cookieless monitoring events (`PRIVACY.md`).
* **Two Visual Styles + Wordless GIF Picker:** shadcn/ui neutral-zinc light (`data-theme="shadcn"`, default on light OS, `rounded-lg` cards, subtle borders) and Linear-inspired dark SaaS (`data-theme="linear"`, default on dark OS, hairline 1px borders, subtle ambient glow), selected via two small animated GIF swatches (`style-shadcn.gif`, `style-linear.gif`) with no visible words (localized `aria-label`/`title`). `?theme=projector` stays available as an explicit accessibility fallback.
* **Test Strategy (2026-12-17):** Minimize new unit tests — restrict them to P0 invariants (Lexis math, fail-closed provenance/gates, privacy/security). Emphasize Playwright E2E (`e2e/`, Chromium local; axe-core ES/EN/PT; zero console/page errors; reduced-motion) for user-visible behavior and regressions; do not add unit tests for routine UI or glue code.
* **WCAG 2.2 AA:** `prefers-color-scheme` selects shadcn or Linear style, accessible text/table alternative for the Canvas2D crowd, keyboard-operable timeline + search combobox + tabs, `>= 44×44 px` touch targets, `prefers-reduced-motion` static state.

---

## Vertical-Slice Wave Order & Estimates

```text
Wave 0a (2–4 days):   Task M  Disposable HTML mockup (`prototype/`) + 1 real computed UN WPP slice + cookieless early monitor hook + Guess-Widget preview + 8–10 sessions + 5 teachers
                          │   Exit: `docs/reviews/2026-12-XX-mockup-findings.md` (dot count, voice, name, widget flow, v1 features, go/no-go)
Wave 0b (~1 week):    Task 0  3-crate workspace (adapted from ruta-astuta-rust-template) + GitHub Actions CI + Cloudflare Pages previews + early cookieless monitoring config
                      Task 1  Walking Skeleton: 1 real country national curve (parsed from real file), 1 path route, Canvas2D crowd, timeline, monitor module
                          │   Deliverable: live PR preview URL with cookieless usage metrics for early demographer & teacher feedback
Gate S (5–7 days):    Task S  Science Gate: HMD-derived cohort reference (ESP, USA), diagonal-approximation choice, empirical scenario bands,
                              two-field provenance, splice rules, pre-1950 source per country, pack-format ADR
                          │   Exit: `docs/validation/science_gate.md` + demographer sign-off. Blocks Tasks 2, 2b, 5 (not Tasks 3, 4).
                          │   Task M Step 4 (Phase 0 human sessions) runs in parallel with Gate S.
Wave 1 (Parallel, ~2w; Tasks 2 & 2b start after Gate S, Tasks 3 & 4 may start during it):
  ├─ Task 2:  Real 10-country national pipeline (WPP/HMD/LAMBdA/HLTDB/STMF), `sources.lock.json`, `validation.json` + real-seeded `survivors-data::twin`
  ├─ Task 2b: Colombia Historical Highlights Pilot (`CO`, 6–7d): two-layer `ShockAnnotation` + `HistoricalHighlight`, multi-source ingest + fail-closed `events_approved.csv` → `events/CO.<hash8>.json <= 80 KB` Brotli + scale go/no-go report
  ├─ Task 3:  Notables candidate queue + lean launch human-approval ledger (~1–2/country/year) + removal SLA (started early — human bottleneck)
  └─ Task 4:  Governance, `PRIVACY.md` (event allowlist + `#w=v1` policy), `CREDITS.md`, `EVENTS_EDITORIAL_POLICY.md`, `UPDATE_PROCESS.md`, `ACCESS_AND_CONTINUITY.md`, `docs/adr/`, ES/PT Classroom Kit drafts
Wave 2 (~2 weeks):    Task 5  Validated Admin-1 regions (pre-registered bars) + Brazil `{censobr}` enhancement + `BoundaryHarmonizationNote` + event pack compiler & `verify-pack` event checks + pre-rendered HTML & `resvg` share cards (including `/w/*` guess teaser cards)
Wave 3 (~2.5 weeks):  Task 6  Comparisons (non-overlapping CI guard), `#f=v1` Family View, optional Highlights layer (toggle + category chips + accessible list), ES/PT/EN formatting + sitemap/hreflang, Projector Mode, WCAG 2.2 AA audit, `/whats-new`
                      Task 6b Extensible `widget-creator` (`/{lang}/widget-creator` + `/w/*` player & `<iframe>` embed): Cohort Survival Guess-Before-Reveal + Progress Guess + Region Compare + Family Mini-Widget + 1-tap platform sharing (WhatsApp/Telegram/X/FB/Email/Web Share) + visible Support/Donate modal
Wave 4 (~1 week):     Task 7  Open CSV dataset + Zenodo `CITATION.cff`, rollback drill, performance/size budget check, monitoring allowlist audit, browser smoke test + final validation report
```

---

## Risk Register

| Risk | Early Signal | Mitigation |
| :--- | :--- | :--- |
| Real regional data missing/inconsistent (pre-1980 Admin-1 births, portal drift, anti-bot) | Phase 0 & Task 1 real-data spike | Ship national first; publish only regions clearing `validation.json` bar; per-country source dossier + `sources.lock.json`. |
| Upstream vintage shift (WPP revision newer than 2024, HMD update) | Task 1 vintage check | Manifest-driven `DatasetVintage` + `sources.lock.json` SHA-256 pins; never silently re-pull. |
| Dataset license/redistribution conflict (IPUMS, LAMBdA, `{censobr}`, NSOs) | Task 2 license audit | Tabulate exact terms in `governance/DATA_ATTRIBUTION.md` before ingest; publish derived aggregates only where permitted. |
| Human review bottlenecks (notables, demographer review, grief/copy review, PT/ES review) | Pre-Wave 1 scheduling | Lean launch notables pool (~1–2/country/year); start Task 3 in Wave 1; budget human hours explicitly below. |
| Bus factor (1 maintainer owns DNS, CDN, GitHub org, fiscal sponsor) | Pre-launch checklist | Two admins on every account + `governance/ACCESS_AND_CONTINUITY.md`. |
| Measurement vs. privacy drift | Phase 0 / Task 4 | Enumerate every external endpoint in `PRIVACY.md` and CSP headers; zero cookies/trackers. |
| Name / trademark conflict (*Survivors / Supervivientes*) | Phase 0 sessions | Test candidates (*Seguimos aquí*, *Los de mi año*, *Mi generación*) in Phase 0; verify domain/trademark before branding spend. |
| Core method unproven while scope grows (unrunnable HMD bar, hand-set bands, mislabeled provenance, missing pre-1950 cohorts) | Task 1 DoD missed; `provisional_base_half_width` in code | Gate S (Task S) blocks Tasks 2, 2b and 5 until ESP and USA pass against the HMD-derived reference and the bands are calibrated. Results are pre-registered, with no tolerance widening after the fact. |
| Fixtures breach data licenses (IPUMS, LAMBdA, ACLED, EM-DAT) | Task 2 fixture commits | Commit real slices only for HMD, WPP, Natural Earth and Wikidata; use synthetic fixtures in the real schema for the rest (Task S, Step 4.8). |
| Scope creep resurrecting cut features (pins, worker, premature binary codec) | Any PR/issue | Enforce Spec §1.2 cut list; changes require a written ADR in `docs/adr/`. |

---

## People, Effort & Accountability Table *(Assign `TODO` Before Public Circulation)*

| Role | Scope & Deliverable | Estimated Effort | Assigned Person |
| :--- | :--- | :--- | :--- |
| **Lead Maintainer** | Architecture, Rust build, CI/deploy, release sign-off | ~8–10 weeks part-time | `TODO — assign before circulation` |
| **Demographer Advisor(s)** | Pre-register and sign off the Gate S methods and results (`science_gate.md`, ADR 0006), then review `validation_report.md`, Admin-1 thresholds, D11 ($\alpha$-CoDa/IQR) decision | 4–6 hours at Gate S + 6–10 hours across Milestones 1–4 | `TODO — assign before circulation` |
| **Copy & Grief Reviewer** | Review ES/PT/EN tone, relabeling, grief note, Phase 0 script | 4–6 hours | `TODO — assign before circulation` |
| **Notables Human Reviewers** | Sign off ~1,000–1,500 launch entries in `notables_approved.csv` | 15–25 hours total (split across 2–3 people) | `TODO — assign before circulation` |
| **Teacher Pilot Lead (5 teachers)** | Pilot 3 ES/PT lesson plans + Projector Mode in 2+ countries | 2–3 hours per teacher | `TODO — assign before circulation` |
| **Usability Testers (8–10, half 60+)** | Phase 0 mockup sessions across CO/BR/MX/ES/US | 30–45 min per participant | `TODO — assign before circulation` |

---

## Review Focus (Pinned Tests)

1. **Unapproved / notorious notable peer (`Q2374`, Pablo Escobar, 1949–1993) & cause-of-death leakage:** Pinned in Task 1 (`notable_requires_approved_status`) and Task 3 (`curation_blocks_unapproved_and_strips_cause_of_death`).
2. **Impossible regional birth counts & unvalidated Admin-1 withholding:** Pinned in Task 1 (`display_hides_headcount_when_births_unreliable`) and Task 5 (`verify_pack_rejects_impossible_birth_share_and_withholds_unvalidated_admin1`).
3. **Disputed boundary policy (Falklands/Malvinas):** Pinned in Task 5 (`boundary_worldview_respects_locale_and_neutral_dashed`).
4. **Malformed path routes, `#f=v1` fragment length/XSS, and zero `#fragment` network leak:** Pinned in Task 5 (`prerender_escapes_html_and_svg`) and Task 6 (`family_fragment_roundtrip_caps_length_and_never_leaves_client`).
5. **Overlapping confidence intervals in comparisons:** Pinned in Task 6 (`comparison_withholds_gap_when_intervals_overlap`).
6. **Widget `#w=v1` injection/harassment payloads & telemetry PII leakage:** `#w=v1` greetings must strip HTML/URLs and cap lengths (`<= 24` name / `<= 80` note); `monitor.rs` must structurally prevent birth years, names, or `#fragment` payloads from entering any analytics event — pinned in Task 1 (`monitor_event_enum_cannot_serialize_pii`) and Task 6b (`widget_fragment_sanitizes_html_urls_and_enforces_length_caps`).

---

## Tasks

### Task M: Disposable Phase 0 Mockup, Real Computed Data Slice & Usability Gate (Wave 0a · 2–4 days)

**Files:**
- Create: `prototype/index.html`, `prototype/mockup.css`, `prototype/mockup.js`, `prototype/compute_sample.py`, `prototype/data.js`, `prototype/SOURCES.md`
- Create (after human sessions): `docs/reviews/2026-12-XX-mockup-findings.md`

**Interfaces:**
- Consumes: One publicly downloadable real demographic table (e.g., UN WPP 2024 life table CSV/ZIP or verified public demographic table)
- Produces: Clickable zero-dependency local prototype (`python3 -m http.server -d prototype 8080`) + real computed `data.js` + SHA-256-logged `prototype/SOURCES.md` + documented usability decisions

**Security flag:** `none`

**Does NOT cover:** Never deployed to production; no Rust build, no framework, no backend, no invented numeric examples.

- [ ] **Step 1: Fetch one real public demographic source & compute `prototype/data.js` via `prototype/compute_sample.py`**
  Write stdlib-only `prototype/compute_sample.py` computing exact Lexis-diagonal cohort survivorship $S(c, a) = \prod_{k=0}^{a-1} (1 - q_{k, c+k})$ for at least 1–2 countries across real birth years (e.g., 1950 & 1990) from a downloaded official file; record URL, vintage, retrieval date, SHA-256, and formula in `prototype/SOURCES.md`. (If any illustrative uncomputed region is shown in stub UI, label strictly with letters `entre A y B`.)
- [ ] **Step 2: Build `prototype/{index.html,mockup.css,mockup.js}` implementing all 7 Phase 0 test states**
  1. Landing: birth-year slider, visible "Type your birthplace" search, stylized 10-country map (re-colors live; unsupported countries open stub request sheet).
  2. Cohort view: integer range per 1,000, Canvas2D dot crowd with `100 ↔ 1,000` toggle + accessible text/table alternative, half-tone uncertain dots + legend, timeline scrubber + coverage stripe, provenance popover, `"Datos a <year>"` badge, persistent prototype banner.
  3. Compare: same year/another place (non-overlapping CI guard), same place 30 years earlier, benchmark country.
  4. Family View: up to 6 rows, relabelable warm dot (`Tú` → `Mamá`), `#f=v1` URL fragment share link + static WhatsApp preview card mock.
  5. Notables rail: hidden `< 21` with calm 1-line explanation; at `21+` shows living + deceased peers with medallions, Wikipedia link, non-functional Report button, zero cause of death.
  6. Modes: Paper Light default, dark toggle, Projector Mode, 390 px mobile layout, `prefers-reduced-motion`.
  7. `?variants=1` A/B toggle: third-person vs. first-person plural copy, name candidates, and D11 optional IQR lifespan span visibility.
  8. **Contextual Feedback Across Surfaces & LLM Review Pipeline (Phase 0 live):** Embed contextual feedback triggers on Landing/Map, Cohort Crowd, Timeline/Coverage, Compare, Family View, Notables, and Widget Creator/Player feeding a unified `<dialog>` that emits structured zero-PII JSON (pre-filled GitHub Issue URL, Copy JSON, Download JSON), paired with `scripts/review_feedback.py` to compile GitHub issues + local feedback drops into an LLM-ready review digest (`docs/reviews/feedback_digest.md`).
- [ ] **Step 3: Visually inspect `prototype/` at `375px` and `1440px` + Projector Mode**
  Serve via `python3 -m http.server -d prototype 8080`, inspect rendered screenshots across desktop, mobile, dark, and projector modes, fix any spacing/contrast/overflow issues, then stop the server.
- [ ] **Step 4: Run usability sessions (8–10 people, half 60+) & 5-teacher preview** *(Human gate)*
  Record findings, verbatim quotes, and go/no-go in `docs/reviews/2026-12-XX-mockup-findings.md`.

**Definition of Done:** Prototype serves cleanly with zero console errors, `SOURCES.md` hashes verify, screenshots inspected, and usability decisions logged before Task 0.

---

### Task 0: Lean 3-Crate Workspace, Standard CI, Cloudflare Pages Previews & Template Hygiene (Wave 0b · 2 days)

**Files:**
- Create: `Cargo.toml`, `rust-toolchain.toml`, `deny.toml`, `clippy.toml`, `.env.example`, `.gitignore`, `justfile`, `AGENTS.md` (with optional local parallel-agent appendix)
- Create: `.github/workflows/{ci.yml,deploy.yml}`, `.github/dependabot.yml`, `.github/ISSUE_TEMPLATE/{bug_report,feature_request,country_data_submission}.yml`, `.github/PULL_REQUEST_TEMPLATE.md`
- Create: `scripts/check_size.sh` (~20-line Brotli wire-size gate)
- Create: `crates/{survivors-core,survivors-data,survivors-web}/Cargo.toml` + minimal `src/` stubs, `crates/survivors-web/{Trunk.toml,index.html,_headers,_redirects}`

**Interfaces:**
- Consumes: Phase 0 exit decisions; scaffolding idioms from `ruta-astuta-rust-template` (repo-relative, no hardcoded local paths)
- Produces: Compiling 3-crate workspace (`L0 -> L1 -> L2`), green GitHub Actions CI (`fmt`, `clippy -D warnings`, `nextest`, `cargo deny`, `trunk build --release`, `check_size.sh`), Cloudflare Pages PR preview URL

**Security flag:** `security` *(enforces `#![forbid(unsafe_code)]`, CSP & `Referrer-Policy` headers, `.env` gitignore, `deny.toml`)*

**Does NOT cover:** Does not install Kani, PMD, or custom `xtask` crates in v1 public CI.

- [x] **Step 1: Initialize git repo, pinned stable + `wasm32-unknown-unknown` toolchain, and 3-crate workspace**
  Configure root `Cargo.toml` (`edition = "2024"`, `unsafe_code = "forbid"`, `unwrap_used = "deny"`, `expect_used = "deny"`, `todo = "deny"`, `unimplemented = "deny"`), commit `Cargo.lock`, add `deny.toml` (restricting `survivors-core` & `survivors-web` while allowing `clap` & `ureq` in native `survivors-data`).
- [x] **Step 2: Add CI, Cloudflare Pages / Workers Static Assets deploy preview, Dependabot, issue/PR templates, `.env.example`, and `scripts/check_size.sh`**
  Configure `_headers` (`default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Cache-Control: public, max-age=300, must-revalidate, no-transform` on `/*.html`, immutable 1-year cache on `/assets/*` & `/packs/*`, plus a scoped `/w/*` override permitting `frame-ancestors *` without `X-Frame-Options: DENY` for `<iframe>` embeds). Keep Cloudflare Web Analytics **disabled** (use Cloudflare Edge Traffic Analytics only). Measure Brotli wire size on the **`trunk build --release` `dist/*_bg.wasm`** output (not raw un-optimized `target/` `.wasm`) in `scripts/check_size.sh` (`<= 300 KB`).
- [x] **Step 3: Verify full clean CI check locally**
  Run: `cargo fmt --all -- --check && cargo clippy --workspace --all-targets -- -D warnings && cargo nextest run --workspace && cargo deny check`
  Expected: PASS (exit 0).

**Definition of Done:** Green CI on first PR, live Cloudflare Pages preview URL responding with CSP headers, zero warnings.

---

### Task 1: Walking Skeleton — Real 1-Country National Curve, Pure `survivors-core`, Canvas2D Crowd & Live Preview URL (Wave 0b · 4–5 days)

**Files:**
- Create: `crates/survivors-core/src/{types,lexis,vintage,crowd,notables,route,i18n,monitor}.rs`
- Create: `crates/survivors-data/src/{main,ingest_real,hmd_check}.rs`
- Create: `crates/survivors-web/src/{main,app,crowd_canvas,timeline_svg,monitor_client}.rs`
- Test: `crates/survivors-core/tests/core_invariants.rs`, `crates/survivors-data/tests/real_country_spike.rs`

**Interfaces:**
- Consumes: `DatasetVintage` manifest + 1 real downloaded HMD/UN WPP national table
- Produces:
  - `pub struct DatasetVintage { pub wpp_vintage: String, pub estimates_end_year: u16, pub reference_year: u16, pub min_birth_year: u16 }`
  - `pub enum Sex { All, Female, Male }` / `pub enum CellSource { DirectRegional, NationalScaledRegional, ModeledBackcast, UnProjection }` / `pub enum BirthDataQuality { Reliable, Unreliable }`
  - `pub struct SurvivalCell { pub s_low: f32, pub s_mid: f32, pub s_high: f32, pub source: CellSource }`
  - `pub struct SurvivalDisplay { pub per_n_low: u16, pub per_n_mid: u16, pub per_n_high: u16, pub scale_n: u16, pub headcount_range: Option<(u64, u64)> }`
  - `pub fn compute_lexis_cohort(...) -> Result<Vec<SurvivalCell>, CoreError>`
  - `pub fn format_survival_display(...) -> SurvivalDisplay`
  - `pub fn build_crowd_frame(...) -> CrowdFrame`
  - `pub struct ApprovedNotablePeer` (no cause-of-death field) + `pub fn filter_cohort_notables(...)`
  - `pub enum MonitorEvent { ViewLoaded, CountrySelected([u8; 2]), DotScaleSelected(DotScale), TimelineScrubbed, TabOpened(TabKind), ThemeChanged(ThemeMode), LangChanged(Lang), WidgetCreated(WidgetKind), WidgetGuessSubmitted(GuessCalibration), WidgetJoinCtaClicked, UnsupportedCountryClicked([u8; 2]) }` *(type-safe zero-PII allowlist — structurally impossible to pass birth years, names, or `#fragments`)*
  - First real compiled JSON pack + live Cloudflare Pages walking-skeleton URL showing 1 real country's cohort curve, Canvas2D crowd + a11y table, timeline coverage stripe, and cookieless early monitoring active on the preview URL

**Security flag:** `security` *(fail-closed non-finite `f64` rejection, `ApprovedNotablePeer` structural omission of cause of death)*

**Does NOT cover:** Does not yet include all 10 countries, Admin-1 regions, comparisons, or Family View.

- [x] **Step 1: Write failing tests (`core_invariants.rs` + `real_country_spike.rs`)**
  Assert: monotonic Lexis survivorship, `estimates_end_year` projection tagging from `DatasetVintage` (zero hardcoded years), `display_hides_headcount_when_births_unreliable`, integer-only display, `notable_requires_approved_status`, `monitor_event_enum_cannot_serialize_pii` (fixed allowlist strings, zero free-text fields), and real HMD 1-country national curve within `<= 0.5 pp` of HMD `bltcoh_1x1`.
- [x] **Step 2: Run tests to verify failure**
  Run: `cargo nextest run --workspace` → Expected: FAIL.
- [x] **Step 3: Implement `survivors-core`, real 1-country loader in `survivors-data`, and minimal Leptos walking skeleton in `survivors-web`**
  Serve CDN-Brotli JSON (per D10); render headline (`"Datos a <reference_year>"`), Canvas2D crowd (using Phase 0 default dot scale) + accessible text/table fallback, and scrubbable timeline with coverage stripe.
- [x] **Step 4: Run tests, `trunk build --release`, and `scripts/check_size.sh`**
  Expected: PASS; `survivors_web.wasm.br <= 300 KB`; deploy preview live for demographer & teacher feedback.

**Definition of Done:** Live preview URL showing 1 real HMD-verified country (`<= 0.5 pp`), green CI, zero warnings, `sources.lock.json` committed for the spike file.

> **Status note:** The walking skeleton shipped with Colombia (UN WPP, non-HMD), so the HMD check was not met here. It moves to Task S, which must pass before Task 2 adds breadth.

---

### Task S: Science Gate — Validated Cohort Method, Empirical Bands, Provenance & Splices (Gate S · 5–7 working days)

**Why:** The skeleton proves the plumbing, not the science. Before 10 countries, regions, highlights and Lexis views multiply the call sites, the core claims must hold. See `docs/reviews/2026-12-16-implementation-plans-review.md` §2–3:

- HMD publishes no cohort tables (`bltcoh_1x1`) for USA or Canada, and only pre-1935 cohorts for Spain and Sweden, so the spec's bar cannot be run as written.
- The displayed bands are hand-set constants (`provisional_base_half_width`).
- National curves are labeled as regional, and every rate is tagged one year late.
- No country except Colombia has cohorts before 1950.

**Files:**
- Modify: `crates/survivors-core/src/{types,lexis}.rs`, `crates/survivors-data/src/{ingest_real,hmd_check}.rs`
- Create: `crates/survivors-data/src/{hmd_reference,bands,splice}.rs`
- Create: `docs/adr/0006-cohort-rate-approximation.md`, `docs/adr/0007-pack-format-rate-surface.md`
- Create: `docs/validation/science_gate.md` (pre-registered methods + results), `data/curation/pre1950_sources.md`
- Test: `crates/survivors-data/tests/science_gate.rs`, additions to `crates/survivors-core/tests/core_invariants.rs`

**Interfaces:**
- Consumes: HMD deaths and exposures by Lexis triangle (ESP, USA; CC BY 4.0), UN WPP 2024 period life tables, LAMBdA / DANE / HLTDB pre-1950 anchors, `DatasetVintage`
- Produces:
  - `pub enum Geography { National, RegionalDirect, RegionalScaled }` and `pub enum DataStatus { Registered, ModelEstimate, Backcast, Projection }`. These two fields replace the single `CellSource` enum.
  - `pub struct Prob(f64)` / `pub struct PctPoints(f64)` newtypes. Today `half_width_pp` is a fraction while `threshold_pp` is in percentage points.
  - `pub struct RateScenarios { pub low: Vec<f64>, pub mid: Vec<f64>, pub high: Vec<f64> }`: bands become low/high rate scenarios, not a constant ± around S.
  - `pub fn hmd_reference_cohort(...) -> Result<CohortCurve, DataError>`: reference survival built from cohort-specific HMD data for every cohort from `min_birth_year`.
  - A per-country `min_birth_year` in the manifest, with the pre-1950 source for each country listed in `data/curation/pre1950_sources.md`.
  - A `science_gate` section in `validation.json`.

**Security flag:** `none` *(scientific-integrity gate; fixture licensing rule below)*

**Does NOT cover:** Adding countries beyond the two reference countries plus Colombia, Admin-1 data, or UI work beyond labeling the bands "provisional".

- [ ] **Step 0: Label the current bands as provisional today**
  On the preview URL and in the prototype, mark every half-tone band and "entre A y B" range as *"rango provisional"* until Step 4 passes.
- [ ] **Step 1: Pre-register methods with the demographer advisor**
  Write the following into `docs/validation/science_gate.md` *before* running anything:
  - the HMD reference construction;
  - the comparison age span;
  - the band calibration method;
  - the splice rules;
  - the intercensal and Admin-1 validation details: ages used, census-coverage correction, age heaping, emigration.

  Record the advisor's sign-off and date.
- [ ] **Step 2: Write failing tests**
  - `hmd_reference_covers_every_cohort_from_min_birth_year`: no dependence on `bltcoh_1x1`.
  - `hmd_check_requires_full_declared_age_span`: no pass on a single overlapping age.
  - `provenance_tags_each_rate_by_its_own_year`: the 1949 cohort's survival to age 1 carries `Backcast`.
  - `national_curve_never_labeled_regional`.
  - `scenario_bands_keep_losses_and_gaps_consistent`: per-band losses satisfy low ≤ mid ≤ high within each scenario.
  - `bands_have_no_hand_set_constants`: band inputs load from the calibration output, with provenance.
  - `pre1950_anchors_resolve_to_sources_lock_entries`: each anchor needs a pinned citation; the uncited 1935 anchor is sourced or dropped.
  - `splice_rules_declared_for_every_source_boundary`.
- [ ] **Step 3: Run tests to verify failure** → `cargo nextest run --workspace` → Expected: FAIL.
- [ ] **Step 4: Implement**
  1. **HMD reference** (`hmd_reference.rs`): build cohort survival for ESP and USA from Lexis-triangle data. Commit fixtures only from HMD (CC BY 4.0).
  2. **Diagonal choice:** compute the cohort curve two ways, from single-year period rates `q(k, c+k)` and from the average of adjacent years `½(q(k, c+k) + q(k, c+k+1))`. Keep whichever is closer to the reference, and record the choice in ADR 0006.
  3. **Empirical bands** (`bands.rs`):
     - calibrate the WPP-versus-HMD residuals in the HMD countries by age band and era;
     - bound the Brass backcast by the spread between the LAMBdA, DANE and HLTDB anchors;
     - emit low/high rate scenarios.

     Remove `provisional_base_half_width`, and make the prototype and the Rust core use the same band method.
  4. **Provenance:** apply the two-field `Geography` + `DataStatus` model, tag each rate by its own calendar year, and give each displayed S the weakest status along its history so far.
  5. **Splices** (`splice.rs`):
     - write a rule for each boundary: backcast → WPP (1950), HMD → WPP projections, national → regional;
     - check Colombia's 1944–1955 infant-mortality slope against LAMBdA's own series;
     - move the pre-1950 anchors from code constants into `sources.lock.json`.
  6. **Pre-1950 coverage:** fill `data/curation/pre1950_sources.md` for all 10 countries (source, licence, first supported birth year). US cohorts born 1926–1932 need a source for the years before 1933.
  7. **Pack format:**
     - measure today's per-cell S pack against a rate-matrix pack (rates per 100,000 or on a log scale, plus scenario matrices and run-length provenance), with curves computed client-side in `survivors-core`;
     - decide in ADR 0007 (per D10, measure first).
  8. **Fixture licensing rule (applies to Task 2):**
     - commit real slices only from HMD, WPP, Natural Earth and Wikidata;
     - use synthetic fixtures in the real schema for IPUMS, LAMBdA, ACLED and EM-DAT;
     - drop `WireTwinServer`.
- [ ] **Step 5: Run tests and write results** → `cargo nextest run --workspace` → Expected: PASS. Record the results, residuals by age band, and the advisor sign-off in `docs/validation/science_gate.md`.

**Definition of Done:**
- ESP and USA national curves fall within `<= 0.5 pp` of the HMD-derived reference across the declared age span, for every cohort from `min_birth_year`.
- Colombia's bands are derived from calibration, with no hand-set constants left in the ingest code.
- The "provisional" label stays until this point.
- The 1949 cohort's survival to age 1 is tagged `Backcast`.
- The pre-1950 table is complete for all 10 countries.
- ADRs 0006 and 0007 are merged, and the advisor's sign-off is recorded.

**No-go:** If ESP or USA miss the bar under both diagonal variants, stop and revise the method before Task 2. Do not widen the tolerance after seeing the results.

---

### Task 2: Real 10-Country National Pipeline, `sources.lock.json`, `validation.json` & Real-Seeded Digital Twin (Wave 1 — Parallel · 1.5–2 weeks)

**Files:**
- Create: `crates/survivors-data/src/{sources,loaders,validate,twin}.rs`
- Create: `sources.lock.json`, `data/fixtures/twin/*` (real slices only for HMD, WPP, Natural Earth and Wikidata; synthetic fixtures in the real schema for IPUMS, LAMBdA, ACLED and EM-DAT, per Task S Step 4.8), `data/curation/shock_annotations.csv`
- Test: `crates/survivors-data/tests/ten_country_twin_e2e.rs`

**Interfaces:**
- Consumes: `survivors_core::{types, lexis, vintage}`, Task S outputs (HMD-derived reference method, ADR 0006 diagonal choice, calibrated band scenarios, `Geography`/`DataStatus` provenance, splice rules, `pre1950_sources.md`, ADR 0007 pack format, fixture licensing rule)
- Produces: `pub trait SourceTransport`, `pub struct TwinTransport` (real-seeded offline digital twin for WPP, HMD/STMF, LAMBdA, HLTDB, IPUMS, IBGE/CONAPO/`rscr` WARCs, Natural Earth POV, Wikidata), real national JSON packs for all 10 countries, `validation.json`, `validation_report_v0.md`

**Security flag:** `security` *(validates upstream CSV/JSON schemas, strict `--` arg separation for `rscr` fallback, SHA-256 verification against `sources.lock.json`)*

**Does NOT cover:** Admin-1 regional publication (Task 5).

- [ ] **Step 1: Write failing tests for 10-country national accuracy (`<= 0.5 pp` against the Task S HMD-derived reference, `<= 2.5 pp` non-HMD intercensal per the method pre-registered in `docs/validation/science_gate.md`) and the `sources.lock.json` SHA-256 check** *(no `WireTwinServer`; CI never touches the network)*
- [ ] **Step 2: Run tests to verify failure** → `cargo nextest run -p survivors-data`
- [ ] **Step 3: Ingest real national tables for all 10 countries (verify latest WPP vintage first!), capture trimmed real fixtures into `data/fixtures/twin/`, implement `TwinTransport` + `validate.rs`**
  Compute pre-1950 Latin American Brass backcasts anchored on LAMBdA + HLTDB, cross-check acute mortality spikes against HMD STMF + cited rows in `shock_annotations.csv`, and emit machine-readable `validation.json` alongside `validation_report_v0.md`.
- [ ] **Step 4: Run offline twin tests & real validation build** → Expected: PASS (`< 3s` offline; all 6 HMD countries `<= 0.5 pp`).

**Definition of Done:** All 10 national curves live on preview URL, `sources.lock.json` pinned with SHA-256s, `validation.json` + `validation_report_v0.md` published, offline twin CI green.

---

### Task 2b: Colombia Historical Highlights Pilot (`CO`, Two-Layer Timeline Context · Wave 1/2 · 6–7 working days)

**Detailed Pilot Spec:** [docs/plans/2026-12-16-colombia-historical-highlights-pilot.md](2026-12-16-colombia-historical-highlights-pilot.md)

**Files:**
- Create: `crates/survivors-data/src/events/{mod,adapters,cluster,verify}.rs`
- Create: `data/curation/{sources_co.md,candidates_co.csv,events_approved.csv,llm_runs_co.jsonl}`
- Create: `docs/validation/events_pilot_co.md`
- Test: `crates/survivors-data/tests/events_curation_gate.rs`

**Interfaces:**
- Consumes: `SourceTransport` (offline fixture/WARC replay), `DatasetVintage`, Colombia ADM1 crosswalk
- Produces: Fail-closed `data/curation/events_approved.csv` (`60–120` human-approved ES/PT/EN events), lazy CDN-Brotli asset `events/CO.<hash8>.json` (`<= 80 KB` Brotli), and scale go/no-go report `docs/validation/events_pilot_co.md`

**Security flag:** `security` *(prompt-injection defense on untrusted archive text, verbatim `evidence_quote` + numeric verification, fail-closed `approved` + reviewer gate, link-only citations with zero paywall circumvention)*

**Does NOT cover:** Does not scale to the other 9 countries or force exhaustive Admin-1 coverage until the pilot passes its scale gate (`>= 40` events, `<= 15` human review hours, clean licensing).

- [ ] **Step 1: Verify Colombia source portfolio & licensing (`data/curation/sources_co.md`)**
  Audit MediaWiki API, Wikidata SPARQL, GDELT BigQuery (partition-pruned + byte-capped, discovery only), UCDP GED, ACLED, DesInventar Colombia, ReliefWeb, EM-DAT (confirmation only), PAHO/INS, DANE, CNMH/Verdad Abierta/Rutas del Conflicto, Hemeroteca Digital/BanRep, and Colombian news archives.
- [ ] **Step 2: Write failing `events_curation_gate.rs` tests**
  Assert: unapproved events fail closed; missing `snapshot_sha256` or non-verbatim `evidence_quote` rejected; year outside `[min_birth_year, reference_year]` rejected; missing ES/PT/EN translation rejected; `events/CO.<hash8>.json` `<= 80 KB` Brotli; recall benchmark checks (1948 Bogotazo, 1985 Armero/Palace of Justice, 1991 Constitution, 1999 Armenia earthquake, 2016 peace accord, 2020 COVID-19).
- [ ] **Step 3: Run Colombia extraction, deterministic dedupe/ranking, optional quote-verified LLM draft, human editorial review (6–12h budget), and compile `events/CO.<hash8>.json`**
- [ ] **Step 4: Run `verify-pack` + write `docs/validation/events_pilot_co.md` scale/no-scale recommendation**

**Definition of Done:** `events/CO.<hash8>.json` passes `verify-pack` at `<= 80 KB` Brotli, `>= 60%` coverage (`1975–2025`) & `>= 90%` (`2000–2025`) with zero filler, review effort `<= 15h`, and scale decision logged.

---

### Task 3: Notables Candidate Queue, Lean Launch Human-Approval Ledger & Removal SLA (Wave 1 — Parallel · 1 week eng + ongoing human review)

**Files:**
- Create: `crates/survivors-data/src/notables/{mod,sparql,spatial,balance,curation}.rs`
- Create: `data/curation/notables_approved.csv`
- Test: `crates/survivors-data/tests/notables_curation_gate.rs`

**Interfaces:**
- Consumes: `survivors_core::notables::{ApprovedNotablePeer, NotableStatus}`, `survivors_data::twin::TwinTransport`
- Produces: `survivors-data notables candidate-queue` & `compile-approved` subcommands; curated launch pool (~1–2 entries/country/birth year, living + deceased `21+`, gender/field balanced)

**Security flag:** `security` *(reputational safety gate: fail-closed human approval, zero cause of death, removal SLA)*

**Does NOT cover:** Does not auto-approve any candidate; does not hotlink Wikimedia thumbnails.

- [ ] **Step 1: Write failing adversarial test `curation_blocks_unapproved_and_strips_cause_of_death`**
  Include `Q2374` (Pablo Escobar, Rionegro 1949–1993), `< 21` death, living peer, male skew, and cause-of-death strings in twin Wikidata fixture; assert fail-closed exclusion unless explicitly approved in `notables_approved.csv`, zero cause-of-death bytes in output, and living+deceased balance.
- [ ] **Step 2: Run test to verify failure** → `cargo nextest run -p survivors-data notables`
- [ ] **Step 3: Implement Wikidata SPARQL loader, spatial `P625` tagging, gender/field balancing, and fail-closed ledger compiler**
- [ ] **Step 4: Run test to verify pass & generate initial review queue for human reviewers**

**Definition of Done:** Adversarial gate green in CI, candidate CSV ready for human sign-off (tracked in People & Effort table), 7-day removal process documented.

---

### Task 4: Open-Source Community Files, `PRIVACY.md`, Credits, ADRs, Continuity & Classroom Kit (Wave 1 — Parallel · 3–4 days)

> **Status (2026-12-17):** Completed via merge `38d786b` / commits `0f1d682`, `83937ff`, `5d08537` (agent `SilverRiver`). The docs-hygiene gate is implemented as the stdlib script `scripts/check_docs.py` (+ `--self-test`, wired in `ci.yml`) instead of the Rust test `docs_hygiene.rs`, per the E2E-first / minimal-unit-test policy. ADRs 0006–0007 remain reserved for Gate S.

**Files:**
- Create: `README.md`, `LICENSE-MIT`, `LICENSE-APACHE`, `CONTRIBUTING.md` (with DCO `Signed-off-by`, `good first issue`, and non-programmer CSV+YAML path), `CODE_OF_CONDUCT.md`, `SECURITY.md`, `PRIVACY.md`, `CREDITS.md`, `THIRD_PARTY_NOTICES.md`, `CHANGELOG.md`
- Create: `governance/{GOVERNANCE.md,NONPROFIT_SETUP.md,DATA_ATTRIBUTION.md,BOUNDARIES_POLICY.md,EVENTS_EDITORIAL_POLICY.md,UPDATE_PROCESS.md,OPEN_SOURCE_RELEASE_CHECKLIST.md,ACCESS_AND_CONTINUITY.md}`
- Create: `docs/adr/{0001-rust-wasm-stack,0002-json-first-pack-format,0003-cloudflare-pages-hosting,0004-privacy-processors,0005-notables-curation-policy}.md`
- Create: `data/releases/whats_new.json`, `classroom/{es,pt}/{01-transicion-demografica,02-desigualdad-regional,03-leer-incertidumbre}.md`, `classroom/print.css`
- Test: `crates/survivors-data/tests/docs_hygiene.rs`

**Interfaces:**
- Consumes: `nothing`
- Produces: Complete public governance, credits (HMD/STMF, WPP, LAMBdA, HLTDB, IPUMS, `{censobr}`, `a3gtd_v1`, `hxy7d_v1`/`cimentadaj/lexis_plot`, `JonMinton/Lexis_Surface_Difference_Maps`, `BugBunny/APCplot`, Galesic 2009, Piepenbrock 2013), 5-line atomic rollback runbook, 5 ADRs, `PRIVACY.md` enumerating all third-party endpoints, and 6 printable ES/PT classroom lesson plans.

**Security flag:** `none`

**Does NOT cover:** Does not contain internal shorthand, hardcoded machine paths, model/skill names, or invented demographic digits.

- [ ] **Step 1: Write failing `docs_hygiene.rs` test**
  Verify required root files exist, zero Open Collective Foundation active claims, US-only deductibility note, all academic/repo credits present, `PRIVACY.md` lists allowed endpoints, `whats_new.json` parses cleanly, and zero internal shorthand leaks into public docs.
- [ ] **Step 2: Author all governance, privacy, credit, ADR, update-process, and classroom files**
- [ ] **Step 3: Run `cargo nextest run -p survivors-data docs_hygiene`** → Expected: PASS.

**Definition of Done:** All community health files, 5 ADRs, `PRIVACY.md`, `CREDITS.md`, `UPDATE_PROCESS.md` (with 5-line rollback), and 6 ES/PT lesson plans verified by CI.

---

### Task 5: Validated Admin-1 Regions, Brazil `{censobr}` Enhancement, `verify-pack`, Disputed Boundaries & Share Cards (Wave 2 · 2 weeks)

**Files:**
- Create: `crates/survivors-data/src/{admin1,censobr_br,csv_contrib,verify_pack,cards}.rs`
- Create: `crates/survivors-core/src/{geo,boundary}.rs`
- Test: `crates/survivors-data/tests/{admin1_validation.rs,cards_prerender.rs}`

**Interfaces:**
- Consumes: `survivors_core::{types, lexis, vintage}`, `survivors_data::{sources, validate}`
- Produces: Validated Admin-1 packs (withholding any failing region per D4 `<= 3.0 pp` & `>= 3` decade bar), `BoundaryHarmonizationNote` (`a3gtd_v1`), `BoundaryWorldview` (Natural Earth v5+ Falklands/Malvinas policy), lazy `events/{iso2}.{hash8}.json` pack compiler (`<= 80 KB` Brotli, fail-closed `events_approved.csv` checks inside `verify-pack`), `verify-pack` CLI (`< 5s`), non-programmer CSV+YAML ingest, and **Zero-Cost Split Share Cards (`$0/mo`)**: pre-rendered `1200×630` OG & `1080×1920` WhatsApp Status PNGs via `resvg` uploaded to **Cloudflare R2** (avoiding the 20,000-file Pages Free cap; routed same-origin `/cards/*`) + thin Cloudflare Worker (`~1–2 ms` CPU, inside Workers Free `10 ms` limit) returning dynamic OG HTML for share & `/w/*` teaser routes.

**Security flag:** `security` *(HTML/SVG escaping on pre-rendered cards, untrusted contributor CSV/YAML path & schema validation)*

**Does NOT cover:** Does not publish unvalidated Admin-1 regions; does not switch from JSON to binary codec unless Task 7 measurement misses the `150 KB` budget.

- [ ] **Step 1: Write failing tests (`verify_pack_rejects_impossible_birth_share_and_withholds_unvalidated_admin1`, `boundary_worldview_respects_locale_and_neutral_dashed`, `prerender_escapes_html_and_svg`, `non_programmer_csv_passes_verify_pack`)**
- [ ] **Step 2: Run tests to verify failure** → `cargo nextest run --workspace`
- [ ] **Step 3: Implement Admin-1 loaders (USMDB, CHMD, JMD, Eurostat, IBGE SIDRA + Brazil `{censobr}` completeness enhancement, CONAPO, DANE/INDEC), `verify-pack`, `BoundaryWorldview`, and `cards.rs` (`resvg` + bundled subsetted font)**
- [ ] **Step 4: Run tests and measure share-card generation budget** → Expected: PASS; document PNG build/edge budget in `docs/adr/0003-cloudflare-pages-hosting.md`.

**Definition of Done:** Validated Admin-1 packs (`>= 4` countries at Month 2 bar, remaining staged), `verify-pack` green, pre-rendered HTML + OG/WhatsApp PNGs verified with escaping tests.

---

### Task 6: Comparisons, `#f=v1` Family View, ES/PT/EN i18n, Map + Visible Search, Projector Mode, WCAG 2.2 AA & `/whats-new` (Wave 3 · 2 weeks)

**Files:**
- Create: `crates/survivors-core/src/{compare,family}.rs`
- Create: `crates/survivors-web/src/{atlas,search,compare_view,family_view,notables_rail,request_view,whats_new,about_credits}.rs`, `crates/survivors-web/styles/tokens.css`
- Test: `crates/survivors-core/tests/compare_and_family.rs`, `crates/survivors-web/tests/ui_logic.rs`

**Interfaces:**
- Consumes: `survivors_core::{types, crowd, geo, boundary, notables, i18n}`, compiled JSON packs, `data/releases/whats_new.json`
- Produces: Full WCAG 2.2 AA web experience (Paper Light default, visible accent-folded birthplace search beside tap-to-select SVG map with insets/capital pills, `pointerdown` + idle-locale prefetch, `/request/{iso2}`, optional `HistoricalHighlight` timeline layer with toggle, category chips, `rel="noopener noreferrer"` citation links & accessible list alternative, 3 comparison modes with non-overlapping CI guard, versioned length-capped `#f=v1&…` Family View with relabelable dot, living+deceased `21+` notables rail + 1-tap Report, Projector Mode, ES/PT/EN shared `{n}` number formatter + `hreflang` + `sitemap.xml`, `/whats-new`, visible **Support / Donate** modal with common services & zero payment trackers, and About/Credits drawer).

**Security flag:** `security` *(ensures `#f=v1` fragment never enters query string/network calls; validates fragment length cap; enforces CSP & third-party endpoint allowlist from `PRIVACY.md`)*

**Does NOT cover:** Does not add `OffscreenCanvas` worker or hover magnification; keeps D11 IQR dispersion behind optional `?variants=1` / advisor flag.

- [ ] **Step 1: Write failing tests (`comparison_withholds_gap_when_intervals_overlap`, `family_fragment_roundtrip_caps_length_and_never_leaves_client`, `number_formatter_uses_locale_separators_es_pt_en`, `search_accent_folds_bogota_and_sao_paulo`)**
- [ ] **Step 2: Run tests to verify failure** → `cargo nextest run --workspace`
- [ ] **Step 3: Implement `survivors-core::{compare,family}` and all `survivors-web` views + self-hosted fonts + WCAG 2.2 AA canvas text/table alternative & `>= 44 px` touch targets**
- [ ] **Step 4: Run tests, `trunk build --release`, and `scripts/check_size.sh`** → Expected: PASS.

**Definition of Done:** Full feature set live on Cloudflare Pages preview, WCAG 2.2 AA contrast/keyboard/table-fallback verified, ES/PT/EN zero-decimal formatting verified.

---

### Task 6b: Extensible `widget-creator`, Guess-Before-Reveal Widget Player & Embeddable Cards (Wave 3 · 4–5 days)

**Files:**
- Create: `crates/survivors-core/src/widget.rs`
- Create: `crates/survivors-web/src/{widget_creator,widget_player}.rs`
- Modify: `crates/survivors-data/src/cards.rs` (add teaser OG/WhatsApp share cards for `/{lang}/w/{iso2}/{region?}/{birth_year}` without revealing the answer prematurely!)
- Test: `crates/survivors-core/tests/widget_codec.rs`, `crates/survivors-web/tests/widget_player_tests.rs`

**Interfaces:**
- Consumes: `survivors_core::{types, crowd, compare, family, monitor::MonitorEvent, i18n}`, `survivors_data::cards`
- Produces:
  - `pub enum WidgetKind { CohortGuess, ProgressGuess, RegionCompareCard, FamilyMiniCard }`
  - `pub enum GuessCalibration { UnderEstimated, WithinRange, OverEstimated }`
  - `pub struct WidgetConfig { pub kind: WidgetKind, pub iso2: [u8; 2], pub region: Option<String>, pub birth_year: u16, pub recipient_label: Option<String>, pub greeting: Option<String>, pub compare_iso2: Option<[u8; 2]> }`
  - `pub fn encode_widget_fragment(cfg: &WidgetConfig) -> String` / `pub fn decode_widget_fragment(fragment: &str) -> Result<WidgetConfig, WidgetError>` *(versioned `#w=v1&…`, strips HTML/URLs, caps `recipient_label <= 24` chars and `greeting <= 80` chars)*
  - `pub fn evaluate_guess(guess_per_n: u16, display: &SurvivalDisplay) -> GuessCalibration`
  - UI routes: `/{lang}/widget-creator` (interactive builder + live preview + 1-tap copy link, sandboxed `<iframe sandbox="allow-scripts">` embed snippet, and zero-SDK outbound share buttons for **WhatsApp, Telegram, X/Twitter, Facebook, Email, and Web Share API**) and `/{lang}/w/{iso2}/{region?}/{birth_year}#w=v1&…` (focused guess-before-reveal experience → real data reveal comparing guess vs. `[low, high]` half-tone crowd → **"Explore full timeline / Support the project"** CTA opening visible non-profit donation & contribution options)

**Security flag:** `security` *(sanitizes untrusted `#w=v1` recipient labels/greetings against HTML/URL injection and harassment abuse; keeps recipient identity out of path/query/logs; scopes `frame-ancestors *` strictly to `/w/*`)*

**Does NOT cover:** Does not store widget configurations on any server or track individual recipients.

- [ ] **Step 1: Write failing tests (`widget_codec.rs` + `widget_player_tests.rs`)**
  Assert:
  1. `widget_fragment_sanitizes_html_urls_and_enforces_length_caps`: strips `<script>`, `https://`, trims recipient label to `<= 24` chars and greeting to `<= 80` chars, round-trips cleanly across all 4 `WidgetKind` variants.
  2. `evaluate_guess_classifies_under_within_over_against_integer_range`: `guess < low` → `UnderEstimated`; `low <= guess <= high` → `WithinRange`; `guess > high` → `OverEstimated`.
  3. `widget_teaser_og_card_does_not_spoil_answer_or_leak_recipient_name`: `/es/w/co/1954` pre-rendered HTML invites a guess without leaking `#w=v1` recipient text.
- [ ] **Step 2: Run tests to verify failure** → `cargo nextest run --workspace`
- [ ] **Step 3: Implement `widget.rs`, `widget_creator.rs`, `widget_player.rs`, and `/w/*` teaser OG cards**
  Ensure the Cohort Survival Guess flow feels warm and curiosity-driven (never morbid), shows a neutral disclosure (*"Shared via link — greeting comes only from your link"*), logs only coarse `MonitorEvent::WidgetCreated(kind)` / `WidgetGuessSubmitted(calibration)` / `WidgetSupportCtaClicked`, and includes a clear invitation to explore the full site or **support the project** (GitHub Sponsors, 501(c)(3) fiscal sponsor, Ko-fi/Stripe & PayPal, or non-financial contributions — zero embedded payment scripts).
- [ ] **Step 4: Run tests, `trunk build --release`, and `scripts/check_size.sh`** → Expected: PASS.

**Definition of Done:** All 4 widget types build & preview cleanly in `/{lang}/widget-creator`, Cohort Survival Guess-Before-Reveal works end-to-end as both standalone link and sandboxed `<iframe>`, teaser OG card verified, and zero PII emitted to monitoring.

---

### Task 7: Open Citable Dataset, Performance Budget Audit, Rollback Drill & Launch Readiness (Wave 4 · 1 week)

**Files:**
- Create: `crates/survivors-data/src/dataset_export.rs`, `CITATION.cff`
- Update: `validation.json`, `docs/validation/validation_report.md`, `data/releases/whats_new.json`
- Test: `crates/survivors-data/tests/release_gate.rs`

**Interfaces:**
- Consumes: Validated compiled packs, `survivors-web/dist/`, `sources.lock.json`
- Produces: Versioned open CSV dataset + Zenodo `CITATION.cff` + methods note, verified performance & wire budgets (`LCP <= 2.0s`, `initial transfer <= 150 KB`, `CLS < 0.05`, `INP < 200ms`), tested 5-line rollback procedure, and browser smoke audit

**Security flag:** `none`

**Does NOT cover:** Does not mint public Zenodo DOI or switch production DNS until external demographer review and 5-teacher pilot sign off.

- [ ] **Step 1: Write failing `release_gate.rs` test**
  Verify CSV dataset schema (`country,region,birth_year,sex,age,s_low,s_mid,s_high,cell_source`), `CITATION.cff` validity, `sources.lock.json` SHA-256 integrity, zero unvalidated Admin-1 leakage, and Brotli wire size check (`scripts/check_size.sh`).
- [ ] **Step 2: Implement `dataset_export.rs`, Zenodo Reserve-DOI embedding, and 3-URL uptime monitor config**
  Use Zenodo's **Reserve DOI** before compiling the release pack so the permanent versioned DOI embeds inside `manifest.json` and the app citation footer; deposit frozen packs + `sources.lock.json` + curation ledger via Zenodo REST API. Configure one free external uptime monitor checking `/`, one deep cohort route, and one `/packs/*` URL every 5 minutes (no `/healthz` endpoint needed).
- [ ] **Step 3: Measure user-facing web budgets (`LCP`, initial compressed KB, `CLS`, `INP`) and run browser smoke check**
  Check desktop (`1440×900`), mobile (`390×844`), Projector Mode, Paper Light/Dark, `prefers-reduced-motion`, shared path-route receiver view, and `#f=v1` Family View reload (confirming zero third-party network requests on core views). If initial compressed transfer `> 150 KB`, open an ADR to enable binary pack encoding; otherwise keep JSON.
- [ ] **Step 4: Drill 5-line Cloudflare Pages rollback & complete `governance/OPEN_SOURCE_RELEASE_CHECKLIST.md`**
  Verify all `TODO` accountability slots are filled, two admins hold access per `ACCESS_AND_CONTINUITY.md`, and teacher pilot + demographer review sign-offs are recorded.

**Definition of Done:** All automated gates green, performance budgets met, smoke checks clean, open dataset staged for Zenodo DOI, ready for staged public launch.
