> [!WARNING]
> **SUPERSEDED** by `docs/specs/2026-12-16-survivors-design-rev2.md`. Kept for historical record only — do not implement from this document (it contains cut features including cohort pins, `OffscreenCanvas` worker, `cohort-api`, Open Collective Foundation, and an unverified illustrative number).

# Survivors — Architecture & Product Design Specification

**Date:** 2026-12-15  
**Status:** Superseded  
**Workspace:** `survivors/`  
**Stack:** Pure Rust (`Leptos` WASM CSR + `Trunk`) · `OffscreenCanvas` Web Worker · SVG Vector Atlas · Offline Bulk + `RustScrapling` (`rscr`) Batch Pipeline · Optional Thin `Axum` Community API

---

## 1. Vision, Scope & Non-Goals

**Survivors** is an open-source, non-profit interactive web application that connects a person's age (birth year) and place of birth (Country + Admin-1 region) to a scientifically grounded, visually evocative representation of how many members of their birth-year cohort remain alive today.

### 1.1 v1 Scope
* **Initial 10-Country Roster (~285 Admin-1 Regions):**
  * **Tier-1 Direct Registry / Subnational Life Tables (6):** United States (51 states/DC via USMDB/HMD), Canada (13 provinces/territories via CHMD/HMD), Japan (47 prefectures via JMD/HMD), Sweden (21 *län* via SCB/HMD/Eurostat), France (18 regions via INSEE/HMD/Eurostat), Spain (19 autonomous communities/cities via INE/HMD/Eurostat).
  * **Tier-2 UN WPP + Official NSO Admin-1 Life Tables / Scaling (4):** Mexico (32 states via CONAPO/INEGI), Colombia (33 departments/Bogotá D.C. via DANE), Brazil (27 states via IBGE), Argentina (24 jurisdictions via INDEC).
* **Interactive World Coverage (~195 Countries Clickable):** All non-v1 countries render as muted interactive silhouettes on the vector atlas. Selecting any unsupported country routes to a dedicated **Request / Notify / Sponsor / Contribute** sheet pre-filled for that country.
* **Timeline-Coupled Notable Deceased Peers (`21+`, `±2` Birth Years):** Hidden when the user's selected age is `< 21`. At `21+`, displays notable figures born within `birth_year ± 2` in the selected Admin-1 who died between age `21` and the scrubbed timeline age, pinned onto the time ruler, with transparent country-level fallback if the Admin-1 has `< 3` matches.
* **Creative Birthplace Picker:** **Atlas-to-Specimen** vector map where centering a country automatically expands it smoothly and drills into its Admin-1 specimen map; adapts on mobile into a swipeable sculptural silhouette rail + full-width Admin-1 map.
* **High-Frame-Rate Visuals:** 1,000-peer Cohort Crowd rendered in a dedicated **`OffscreenCanvas` Web Worker** (with automatic main-thread `Canvas2D` fallback) plus spring-driven focus lens, tabular odometer numerals, and `prefers-reduced-motion` compliance.
* **Progressive Disclosure & Community Layer:** Clutter-free landing page, contextual micro-feedback prompts as users explore deeper layers, and privacy-preserving **cohort query pins** showing where others from the same birth-year cohort explored.
* **Open-Source & Lean Non-Profit Foundation:** Dual-licensed MIT / Apache-2.0 code, documented contributor "Add a Country" workflow, and lean fiscal-sponsor non-profit structure.

### 1.2 Explicit Non-Goals (v1)
* **No sub-Admin-1 (city/municipal) mortality modeling:** Mortality is modeled at Country and Admin-1 granularity; birth cities are used only offline to map Wikidata notables into Admin-1 polygons.
* **No internal/international lifetime migration tracking:** v1 models **biological survival of the birth cohort** (how many born in that place & year are alive anywhere today), explicitly disclosed in the Methodology badge rather than conflated with current census residency.
* **No live request-time web scraping:** Demographic data updates annually; `rscr` runs strictly offline/batch with WARC replay—never on user page loads.
* **No user accounts, login walls, or bespoke payment processing:** Donations route through a non-profit fiscal sponsor (e.g., Open Collective / Every.org); email signup for unsupported countries is strictly optional and single-purpose.
* **No `expo/exact` runtime dependency in v1:** Kept cleanly swappable via framework-free `cohort-core` and `cohort-model` crates.

---

## 2. User Experience, Layers & Special UI Effects

### 2.1 Progressive Disclosure (Clutter-Free First Impression)
The interface avoids form boxes, dense toolbars, and explanatory walls of text. Curiosity drives depth across four calm layers:

1. **Layer 0 — Landing Canvas (Minimal & Inviting):**
   * One evocative prompt: *"How many people born with you are still here today?"*
   * A tactile **Birth Year / Age Dial** (`1926–2026`, tabular numerals) paired immediately with the live **Vector Atlas**.
   * Moving the age dial before picking a country **re-colors all 10 supported countries live** by survival rate—inviting immediate touch/click exploration.
   * Zero popups, zero cookie banners (no tracking cookies), zero dropdown forms.
2. **Layer 1 — Atlas-to-Specimen Birthplace Selection:**
   * **Auto-Expanding Centered Country (Focus Lens):** On desktop, hovering, keyboard-stepping, or panning a country toward the atlas center smoothly scales it up (`1.0x → 1.38x`) via critically damped spring animation with soft surface elevation and muted background contours.
   * **Specimen Drill-Down:** Selecting a supported country morphs the viewport into its **Admin-1 Specimen Map** (with curated projection insets for AK/HI, Canarias, DOM-TOM, Okinawa and clickable callout pills for tiny capital districts: `DC`, `CDMX`, `Bogotá D.C.`, `CABA`, `Tokyo`, `Ceuta/Melilla`). Users can choose any Admin-1 region or tap *"Entire Country"*.
   * **Unsupported Country Route (`/request/:iso2`):** Clicking any of the other ~185 countries smoothly expands it in a muted accent tone and opens an inline sheet: *"We haven't compiled [Country] yet"* with three clear actions: **(1) Upvote / Notify me when added**, **(2) Sponsor this country (tax-deductible donation)**, and **(3) Contribute census data or an adapter on GitHub**.
   * **Mobile Adaptation (`libcosmic`-inspired):** Below `768px`, the world atlas folds into a swipeable **Sculptural Country Silhouette Rail** (centered card auto-scales) that expands into a full-width touch-friendly Admin-1 map.
   * **Universal Accessibility Shortcut:** Pressing `/` opens an instant type-to-jump country/region palette (always accessible, never cluttering the primary canvas).
3. **Layer 2 — Cohort Exploration (Synchronized Multi-View):**
   * **Headline & Confidence Pill:** *"84.2% still alive · ~612,000 of 727,000 born in Antioquia (1985)"* with tabular-numeral spring transitions and a clickable **Data Confidence & Provenance Pill** (`Tier 1 Direct Registry` / `Tier 2 Official NSO Scaled` / `Pre-1950 Relational Backcast ±X%`).
   * **1,000-Peer Cohort Crowd (`OffscreenCanvas` Worker):** Deterministic phyllotaxis / golden-angle organic cluster (or structured unit grid toggle) where each dot = `0.1%` of the birth cohort (exact human scale shown). Hovering highlights life-stage clusters; one warm accent dot anchors *"You"*.
   * **`re_time_ruler`-Inspired Timeline Scrubber + SVG Survival Curve:** Zoomable age/year ruler (`Birth Year → 2026`) with adaptive decade ticks, historical shock annotations (WWII, mid-century infant-mortality drop, 1990s shifts, COVID-19), 1-click ghost comparison curve (*"Compare with Japan / Sweden / National average"*), optional Sex toggle (`All / Female / Male`), and keyboard playback (`Space` play/pause, `←/→` step year).
   * **Notable Deceased Peers (`21+`, `±2` years):** Hidden when `age < 21`. At `21+`, vertical pin markers appear directly along the time ruler at each peer's age of death (`21..=scrubbed_age`), synchronized with a respectful horizontal/side rail (`Name · Occupation · Admin-1 · b. YYYY – d. YYYY (age X) · Wikipedia`). When `< 3` Admin-1 matches exist, supplements up to 3–5 entries from the same country clearly badged *"National cohort peer"*.
4. **Layer 3 — Deeper Exploration, Cohort Pins & Contextual Feedback:**
   * **Anonymous Cohort Query Pins:** Toggleable subtle pulsing pins on the atlas & Admin-1 maps showing regions recently queried by other visitors in the same 5-year birth cohort (`"Peers from 1984–1988 also explored..."`).
   * **Contextual Micro-Feedback:** Unobtrusive single-click prompts appear *only* after a user explores Layer 2 (e.g., inside the Provenance popover or Notable Peers footer): *"Spot a data issue?"*, *"Suggest a notable peer"*, *"Share feedback on this view"*—automatically attaching the current `AppRoute` (never personal data).

### 2.2 Visual Grammar & Special UI Effects Budget
Design tokens derive from `gpui-kit`'s `.theme-schema.json` (semantic surface, elevated, muted, accent, warning, danger) and `zed`'s surface elevation + `font-variant-numeric: tabular-nums` discipline, supporting both **Editorial Dark** (default gallery feel) and **Paper Light** themes:
* **GPU-Composited Map Morphs (`0 ms` Re-Projection):** Atlas focus-lens magnification (`1.0x → 1.38x`) and specimen drill-down use GPU CSS `transform: translate3d(...) scale(...)` anchored to each region's precomputed **Pole of Inaccessibility (`polylabel`)** (never bounding-box centers that land in the ocean for Japan/Florida) plus SVG `vector-effect: non-scaling-stroke` so coastlines stay razor-sharp without re-tessellating paths per frame.
* **80ms Hover-Dwell Speculative Prefetch:** Hovering or centering a supported country for `80ms` prefetches `packs/{iso2}.<hash8>.bin` into an in-memory cache (`AbortController`-managed); because typical human click reaction is `200–350ms`, clicking opens the Admin-1 specimen view with **near-0 ms perceived latency**.
* **Zero-Alloc `OffscreenCanvas` Worker + 4-Bucket `Path2D` Batching:** `cohort-web` transfers `<canvas>` ownership via `transferControlToOffscreen()` to `cohort-worker`. The worker runs a fixed-size Struct-of-Arrays (`[f32; 1000]`) spring integrator (zero heap allocations per frame), batches all 1,000 dots into **4–5 `Path2D` fill calls** grouped by life stage (10× faster on mobile than 1,000 per-dot style switches), and **auto-sleeps the `rAF` loop** once springs settle (`max(|v|) < 0.01`) for 0% idle battery drain.
* **Graceful Fallback:** Feature-detects `typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function'` with a `500ms` handshake timeout; if unavailable, runs the exact same `CrowdFrame` draw loop on the main thread.
* **Editorial Typographic Medallions (Zero Image Hotlinks):** Notable peers render as crisp monogram + occupation-glyph medallions tinted by semantic era tokens (with Wikipedia link-out) instead of hotlinking Wikimedia thumbnails—eliminating rate-limits, broken aspect ratios, CLS jitter, and third-party tracking.
* **Subsetted Variable Typography & Motion Budget:** Latin-extended `WOFF2` subset (`~20 KB`, `unicode-range` split, system CJK fallback, `font-display: swap`, `tabular-nums`) prevents layout reflow during timeline scrubbing. Respects `prefers-reduced-motion: reduce` and caps canvas DPR at `2.0`.

---

## 3. System Architecture & Crate Boundaries

```text
survivors/
├── Cargo.toml                  # Rust 2024 workspace, strict clippy/unsafe lints
├── docs/specs/                 # Architecture & design specifications
├── governance/                 # GOVERNANCE.md, NONPROFIT_SETUP.md, DATA_ATTRIBUTION.md
├── CONTRIBUTING.md             # "Add a Country / Admin-1 Pack" contributor playbook
├── crates/
│   ├── cohort-core/            # [wasm32 + native] Canonical schema, Lexis math, Brass-logit, crowd layout
│   ├── cohort-model/           # [wasm32 + native, zero Leptos] Routes, time ruler, theme tokens, view-models
│   ├── cohort-worker/          # [wasm32 worker] OffscreenCanvas 60fps crowd renderer & spring physics
│   ├── cohort-web/             # [wasm32 Leptos CSR + Trunk] Atlas, Admin-1 map, SVG curve, ruler, UI shell
│   ├── cohort-ingest/          # [native CLI] Bulk UN WPP/HMD/USMDB/CHMD/JMD + rscr NSO adapters + map compiler
│   ├── notables-ingest/        # [native CLI] Wikidata SPARQL + spatial Admin-1 assignment + notables packer
│   └── cohort-api/             # [native Axum, optional] k-anonymous pins, country requests, micro-feedback
└── assets/compiled/            # Generated manifest.json + boot.<hash8>.bin + packs/{iso2}.<hash8>.bin
```

### Key Architectural Invariants
1. **Framework Isolation:** `cohort-core` and `cohort-model` have **zero** `leptos`, `web-sys`, or DOM dependencies. Every route (`AppRoute`), timeline layout (`TimeRulerLayout`), and view snapshot (`CohortViewState`) is pure Rust, unit-testable natively, and portable to `expo/exact` or another shell later.
2. **URL-First State (`AppRoute`):** Every navigable view encodes canonically into the URL:
   * `/` — Layer 0 landing atlas (`?age=38&sex=all`)
   * `/c/CO` or `/c/CO/CO-ANT?age=38&t=38&sex=all&cmp=JP` — Country or Admin-1 cohort view
   * `/request/DE?age=38` — Unsupported country request / sponsor / contribute view
3. **Zero-Backend Independence:** `cohort-web` functions 100% statically on Cloudflare Pages / GitHub Pages even if `cohort-api` is unconfigured or unreachable.

---

## 4. Data Pipeline, Scientific Modeling & Binary Contracts

### 4.1 Demographic Cohort Engine (`cohort-core` + `cohort-ingest`)
* **Lexis Diagonal Survivorship:** For birth year $c \in [1926, 2026]$ and target age $a \in [0, 2026 - c]$, single-year age-period mortality probabilities $q_{k, c+k}$ are integrated along the cohort diagonal:
  $$S(c, a) = \prod_{k=0}^{a-1} \bigl(1 - q_{k,\, c+k}\bigr), \qquad N_{\text{alive}}(c, a) = B_c \cdot S(c, a)$$
* **Pre-1950 Backcasting (Non-HMD Countries):** Fits two-parameter **Brass logit relational life tables** ($\text{logit}\, l_x = \alpha_t + \beta_t\, \text{logit}\, l_x^{(s)}$) anchored to 1950–1960 UN WPP trajectories and historical census/infant-mortality benchmarks, widening `[S_low, S_mid, S_high]` uncertainty intervals accordingly.
* **Admin-1 Subnational Modeling:**
  * *Tier 1 (Direct):* Uses published Admin-1 life tables directly (USMDB, CHMD, JMD, Eurostat/INSEE/INE/SCB).
  * *Tier 2 (Scaled Official NSO):* Computes regional relational shift $\Delta\alpha_r$ matching official NSO regional life expectancy $e_{0,r}$ / IMR (DANE, IBGE, CONAPO, INDEC) applied to the national Lexis matrix, tagged `ScaledOfficialNsoAdmin1` with widened confidence bounds.
* **Batch-Only `RustScrapling` (`rscr`) NSO Workflow:**
  * Bulk CSV/ZIP loaders ingest UN WPP 2024, HMD, USMDB, CHMD, JMD, and Eurostat directly.
  * For JS-heavy NSO portals (DANE, IBGE, CONAPO/INEGI, INDEC), each country adapter lives in its own isolated module (`adapters/<iso2>/crawl.toml` + pure `RawPayload -> CanonicalAdmin1Table` normalizer).
  * Uses `rscr distill` to promote SPAs to Rung-0 JSON, `rscr ledger watch` for SHA-256 change detection, and **WARC capture + `rustscrapling replay`** so CI and contributors can run tests 100% offline.

### 4.2 Notable Deceased Peers Pipeline (`notables-ingest`)
* **Structured Source:** Batch Wikidata SPARQL queries + Wikipedia sitelink counts (across EN/ES/PT/FR/SV/JA editions) — zero fragile HTML scraping.
* **Spatial Admin-1 Classification:** Maps each person's birth place (`P19`) primarily via **point-in-polygon** (`P625` coordinates against our compiled Natural Earth Admin-1 polygons), falling back to `P131` hierarchy only when coordinates are absent.
* **Strict Quality & Respectfulness Filter:**
  * Both `birth_year` and `death_year` exact (at least year precision), `death_year <= 2026`, `death_age >= 21`.
  * Excludes perpetrator/criminal/terrorist occupation & instance classes.
  * Ranks by multi-edition Wikipedia sitelinks + summary completeness; caps to top `6` per `(admin1, birth_year)` bucket (plus national top `6` per `(country, birth_year)` for fallback).
  * Packed pre-sorted by `(admin1_id, birth_year)` so runtime `birth_year ± 2` queries resolve via `O(log n)` `partition_point` binary slices with zero allocations; returns peers with `21 <= peer.death_age <= scrubbed_age`, supplementing from the country bucket (explicitly badged) when `< 3` Admin-1 matches exist.

### 4.3 Two-Tier Quantized & Content-Addressed Binary Packs
* **Fixed-Point Delta Survival Encoding (`u16`):** Survival probabilities $S(c, a) \in [0, 1]$ store as `u16` (`0..=65535`, `0.0015%` precision — 100× finer than census uncertainty) delta-encoded along age (`S[a-1] - S[a] >= 0`), compressing 5–8× tighter under Brotli than `f32` arrays. Tier-2 Admin-1 regions store only compact Brass relational spline coefficients (`Δα` knots + `Δβ` + birth share) evaluated lazily against the national curve in `< 5 µs`, cutting Admin-1 data size by `> 95%`.
* **Shared-Arc Visvalingam-Whyatt Topology:** Neighboring polygons share `i16` delta-encoded arcs simplified with area-preserving Visvalingam-Whyatt (eliminating 1px inter-region seams and cutting geometry bytes 40–60%) plus precomputed `polylabel` visual centers.
* **Content-Addressed Immutable URLs (`<hash8>`):** Packs emit with content hashes (`boot.<hash8>.bin`, `packs/{iso2}.<hash8>.bin`) mapped via a tiny `< 1 KB` `manifest.json`, enabling `Cache-Control: public, max-age=31536000, immutable` with zero stale-cache bugs across releases.
* **`assets/compiled/boot.<hash8>.bin` (`< 220 KB` Brotli):**
  * Simplified `i16` shared-arc polygons + `polylabel` anchors for all ~195 world countries (10 supported at medium detail + ~185 unsupported at coarse clickable detail).
  * National `u16` delta-encoded Lexis survival tables (`1926–2026`, `All/Female/Male`) + historical shock annotations for all 10 supported countries.
  * Schema version + SHA-256 manifest header.
* **`assets/compiled/packs/{iso2}.<hash8>.bin` (`~45–120 KB` Brotli each, 80ms hover-prefetched & cached):**
  * Curated local-projection quantized `i16` shared-arc Admin-1 polygons + inset geometry + `polylabel` centers + capital callout anchor coordinates.
  * Admin-1 survival tables (Tier 1) or compact Brass relational splines (Tier 2) + provenance metadata.
  * Pre-sorted notable deceased peers (`21+`) for that country and its Admin-1 regions.

### 4.4 Wire Delivery, Wasm Code-Size Budget & Optimization Pipeline
Two-tier quantized packs minimize **data bytes**; the build and HTTP delivery pipeline independently bounds **executable `.wasm` code bytes** and repeat-visit transfer size using a measure-first hierarchy:

* **Adopted in v1 Build & Source Discipline (Stable Rust, Contributor-Friendly):**
  1. **Browser-native primitives over bundled crates:** No Rust compression (`flate2`/`brotli`), TLS/crypto, or heavy `serde_json` / `chrono` formatting tables inside `cohort-web` or `cohort-worker`. Rely on HTTP `Content-Encoding: br` (and `DecompressionStream` if needed), lean binary `postcard` decoding for `.bin` packs, `Intl.NumberFormat` (via thin JS binding) or `itoa`/`ryu` for numerals (avoiding `core::fmt::write` retention), and native `JSON.parse` for tiny `cohort-api` responses.
  2. **Avoid `Asyncify` & minimize `call_indirect` bloat:** Use native Rust `async` (`wasm-bindgen-futures`) + `OffscreenCanvas` worker (zero Asyncify ~20% code-size penalty). Keep hot generic views de-monomorphized (thin generic wrappers over concrete inner helpers) so trait-object / indirect-call tables stay compact (`ToughCall` insight).
  3. **Route-level lazy splitting:** Use Leptos `#[lazy]` / `#[lazy_route]` (or `wasm-split --multi-split` strictly **before** `wasm-opt`'s `duplicate-function-elimination` pass / with `--skip-pass=duplicate-function-elimination`) so Layer 0 landing only loads the Atlas + Age Dial, deferring `/request/:iso2` and deeper analytical panels until navigated.
  4. **Compressed-wire budget gate (not raw bytes):** Optimize and assert against **Brotli-compressed wire bytes** (`cohort_web.wasm.br <= 250 KB`, `cohort_worker.wasm.br <= 60 KB`, `boot.<hash8>.bin.br <= 220 KB`), testing `-Oz` vs. `-Os` because aggressive peephole passes can increase entropy and hurt Brotli compression.
  5. **Dominator-tree retention audits:** Run `slimwasm top --retained` / `twiggy dominators` in CI/release checks to catch accidental `core::fmt`, `Debug`, or panicking-path retention early.
  6. **RFC 9842 Compression Dictionary Transport (`dcb`/`dcz`) at the CDN edge:** Configure static `Use-As-Dictionary` HTTP headers (with automatic fallback to standard `br`) for **(a)** consecutive `.wasm` version updates (`v1 → v2` delta transfer) and **(b)** a shared static dictionary across `packs/{iso2}.<hash8>.bin` so exploring multiple countries transfers near-zero repeated schema/string bytes.
* **Measure-First Release Hardening Gate (Only If `.wasm.br` Exceeds `250 KB`):**
  * Keep **stable Rust** for local development and open-source contributors; enable nightly `-Zbuild-std` + `-Cpanic=immediate-abort`, `wasm-snip` + `wasm-opt --dce`, or `wasm-metadce` strictly in the production release job if compressed wire size crosses budget.
* **Explicitly Skipped:** `wasm-ctor-eval` (tables are already precomputed offline into `boot.<hash8>.bin`), WasmGC (N/A for Rust), and SMT bytecode superoptimization (`CROW`/`Souper-Wasm`, `~0.33%` median gain at high build cost).

---

## 5. Privacy-Preserving Community Layer (`crates/cohort-api`)

An optional, ultra-lean stateless `Axum` + SQLite (or edge D1) micro-service powers three community touchpoints with **zero tracking and zero PII**:

| Endpoint | Payload / Storage | Privacy & Abuse Guardrails | Static Fallback (If API Disabled/Offline) |
| :--- | :--- | :--- | :--- |
| `POST /v1/pins/ping` & `GET /v1/pins?cohort=1985` | Increments `cohort_pins(cohort_5y, iso2, admin1_id, count, day_utc)` and returns top active Admin-1 centroids for that 5-year cohort. | Stores **only** aggregated integer counters (no IPs, no user IDs, no cookies, no sub-day timestamps). Public responses apply a k-anonymity floor (`count >= min_k`, default `3`, configurable to `1` during seeded beta) + token-bucket rate limiting. | Renders clearly labeled curated sample pins or hides the toggle gracefully. |
| `POST /v1/country-requests` | `{ iso2, optional_email }` → increments public country-demand counter; stores optional email in isolated hashed/encrypted notify table only if explicitly opted in. | Single-purpose opt-in with immediate one-click unsubscribe; ISO-2 validated against known world list; rate-limited. | Links directly to pre-filled GitHub Country Request issue + fiscal-sponsor donation page. |
| `POST /v1/feedback` | `{ route, category, note }` (`<= 1,000` chars). | No personal identifiers required; sanitized and persisted to moderation queue or forwarded to GitHub Discussions/Issues webhook. | Opens pre-filled GitHub Issue / Discussion URL with the current `AppRoute`. |

---

## 6. Lean Open-Source & Non-Profit Setup

To keep overhead near zero while maximizing contributor velocity and donor trust:
* **Licensing:** Code dual-licensed **MIT OR Apache-2.0** (standard Rust ecosystem); compiled datasets carry explicit `DATA_ATTRIBUTION.md` respecting HMD, UN WPP, NSO, Natural Earth (public domain), and Wikidata/Wikipedia (CC0 / CC-BY-SA).
* **Fiscal Sponsorship First (`governance/NONPROFIT_SETUP.md`):** Operate initially under a recognized open-source/civic **501(c)(3) fiscal sponsor** (e.g., Open Collective Foundation / Hack Club Bank / Civic-tech fiscal host) rather than immediately incorporating a standalone 501(c)(3). This unlocks tax-deductible donations, public financial transparency, grant eligibility, and contributor micro-grants in days instead of 6–12 months of IRS/accounting overhead, with clean bylaws/spin-out criteria documented in `GOVERNANCE.md`.
* **Modular "Add a Country" Contributor Contract (`CONTRIBUTING.md`) + 5-Second Pack Verifier:** Adding Country #11 requires touching only one self-contained directory (`adapters/<iso2>/`), passing offline WARC replay + `cohort-core` invariant tests, and running `cargo run -p cohort-ingest -- verify-pack <iso2>` (which validates monotonicity, polygon winding/containment, `polylabel` land anchors, `death_age >= 21`, and Brotli size budgets in `< 5s`)—making community PRs small, isolated, and easily reviewable.

---

## 7. Error Handling & Graceful Degradation

| Failure Condition | User-Visible Behavior | Technical Handling |
| :--- | :--- | :--- |
| Country pack fetch fails / offline | Displays clear retry pill over Admin-1 view while keeping **national-level** data (already in `boot.<hash8>.bin`) fully interactive. | Typed `PackLoadState::Error(msg)` in `cohort-model` with exponential retry & in-memory cache. |
| `OffscreenCanvas` / Web Worker unsupported | Identical visual output on main thread; zero error shown. | Runtime capability check falls back to main-thread `CohortCrowdRenderer` sharing identical Rust draw code. |
| Malformed URL query params (e.g. `?age=999&c=ZZ`) | Clamps age to `[0, 100]`, routes unknown ISO-2 cleanly to landing atlas with gentle notice. | Total, panic-free `AppRoute::parse()` with property tests. |
| `cohort-api` unavailable / rate-limited | Core demographic app remains 100% functional; feedback & country-request buttons fall back to pre-filled GitHub / Sponsor links. | Strict `2.5s` client timeout; non-blocking async side effects. |
| Sparse notable peers (`< 3` in small Admin-1) | Transparently supplements from same country (`±2y`) with explicit *"National cohort peer"* label; if still `0` (e.g., age 21), shows calm empty state (*"No verified notable peers recorded in this narrow window yet"* + *"Suggest one"* link). | Deterministic fallback tiering in `cohort-model`. |

---

## 8. Adversarial Failure-Mode Check

| # | Failure Mode | Severity | Mitigation Baked Into Design |
| :--- | :--- | :--- | :--- |
| **1** | **Tiny & Non-Contiguous Admin-1 Regions Break Map Interaction:** Capitals (`Bogotá D.C.`, `CDMX`, `CABA`, `DC`, `Tokyo`, `Ceuta/Melilla`) collapse to `< 3px`; remote territories (`AK/HI`, `Canarias`, `DOM-TOM`, `Okinawa`) blow out projections. | **Critical** | Per-country curated projections + inset tiles + dedicated capital callout pills beside the specimen map + `/` keyboard quick-jump. |
| **2** | **Wikidata Notables Mis-Assignment or Inappropriate Entries:** Broken `P131` chains, missing dates leaking living/`<21` entries, or crime perpetrators appearing in the cohort strip. | **Critical** | Spatial point-in-polygon (`P625`) primary Admin-1 classifier, hard `death_age >= 21` & exact-year filters, perpetrator exclusion list, sitelink notability ranking, and country fallback. |
| **3** | **Mobile Payload Bloat (195 Countries + 285 Admin-1 Polygons + Life Tables + Notables):** Embedding everything into `.wasm` stalls mobile load (`> 10 MB`). | **Critical** | Two-tier binary split: `boot.<hash8>.bin` (`< 220 KB` Brotli) + lazy per-country `packs/{iso2}.<hash8>.bin` (`~45–120 KB` Brotli) with `i16` shared-arc quantization. |
| **4** | **`OffscreenCanvas` Worker Bundling & Safari Compatibility Friction:** `Trunk` + WASM workers can fail silently or glitch on older iOS Safari builds. | **Critical** | Keep all crowd simulation, spring physics, and frame-buffer state (`CrowdFrame`) pure in `cohort-core` (zero `web-sys`), and isolate worker boot behind explicit capability detection + a `500ms` handshake timeout that auto-falls back to a thin main-thread `Canvas2D` draw loop. |
| **5** | **Cohort Presence Pins Privacy Leak or Spam Pollution:** Raw query logs risk fingerprinting rare `(birth_year, tiny_region)` queries; bots could flood pins or country requests. | **Critical** | Store only k-anonymous 5-year cohort × Admin-1 aggregate counters (zero PII/IP), enforce `count >= K` threshold + rate limits, and keep the API strictly optional. |
| **6** | **Non-Profit Legal Overhead Blocking Early Momentum:** Premature 501(c)(3) filing stalls launch for months. | **Minor** | Fiscal-sponsor-first governance model documented in `governance/NONPROFIT_SETUP.md`; zero launch dependency on legal incorporation. |

---

## 9. Testing & Verification Strategy

1. **`cohort-core` (Unit + Property Tests):** Monotonic survivorship $S(c, a+1) \le S(c, a)$, probability bounds $[0, 1]$, `low <= mid <= high`, Brass-logit round-trip accuracy, deterministic crowd coordinates, and HMD reference cohort verification checkpoints.
2. **`cohort-model` (Headless UI Logic Tests):** `AppRoute` parse/format round-trips (including fuzz/malformed URLs), `re_time_ruler` tick-spacing & pin collision tests, `21+` notable-peer age gating & fallback rules, and focus-lens spring convergence.
3. **`cohort-ingest` & `notables-ingest` (Offline Deterministic Tests):** WARC replay fixture tests for `rscr` NSO adapters, Admin-1 point-in-polygon assignment golden tests, compressed wire-size budget assertions (`boot.<hash8>.bin.br <= 220 KB`, `cohort_web.wasm.br <= 250 KB`, `cohort_worker.wasm.br <= 60 KB`), dominator-tree retention check (`slimwasm` / `twiggy`), and schema round-trip checks.
4. **`cohort-api` (Integration Tests):** k-anonymity threshold enforcement, zero-PII schema checks, rate-limiting, and ISO-2 validation.
5. **End-to-End Browser Verification:** Verify live `trunk serve` build on both desktop (`1440×900`) and mobile (`390×844`) viewports—checking `OffscreenCanvas` worker handshake + fallback, auto-expanding centered country morph, unsupported country sheet, `re_time_ruler` scrubbing, `21+` notable pins, and zero console errors.
