# Survivors — Design Specification (Rev 2.1)

**Date:** 2026-12-16  
**Status:** Active Specification (incorporates `docs/reviews/2026-12-16-fresh-eyes-review.md` and `docs/reviews/2026-12-16-mockup-best-practices-review.md`)  
**Stack:** Pure Rust (`#![forbid(unsafe_code)]`, Edition 2024, 3-crate initial workspace) · `Leptos` WASM CSR (`Trunk`) + Main-Thread Canvas2D & SVG · Cloudflare Pages (`_headers`, `_redirects`, PR previews, Brotli) · Static Pre-Rendered Path Routes & `resvg` Share Cards

---

## 1. Vision, Scope & Prototype Gate

**Survivors** *(provisional name — tested in Phase 0 against candidates including "Seguimos aquí", "Los de mi año", and "Mi generación")* is an open-source, non-profit, privacy-respecting web application and open dataset answering one human question with verifiable demographic rigor:

> *"Of everyone born where and when I was, how many of us are still here?"*

### 1.1 v1 Scope *(Confirmed by Phase 0 Usability Findings)*
* **Reference Date, Age Convention & Vintage Metadata (D1, D2):**
  * All dataset vintages and boundaries are manifest-driven (`wpp_vintage`, `estimates_end_year`, `projection_years`, `reference_year`, `min_birth_year`) — never hardcoded in prose, types, or tests. Verify before live ingestion whether a newer WPP revision has superseded WPP 2024; record the exact vintage in `sources.lock.json`, `manifest.json`, and `validation.json`.
  * Reference convention: **"as of mid-`reference_year` edition; age reached in `reference_year`."** Display `"Datos a <reference_year>"` / `"Dados de <reference_year>"` / `"Data as of <reference_year>"` near the headline and disclose that the site stays fixed between annual data releases.
* **Initial 10 Countries & Staged Regional Validation:**
  * National Lexis cohort curves (`min_birth_year..=reference_year`, All / Female / Male) for **US, CA, JP, SE, FR, ES, MX, CO, BR, AR**.
  * Admin-1 regional curves (~285 regions total) published **only where per-cell validation clears pre-registered numeric thresholds** (expect `>= 4` countries at Month 2, rolling out remaining validated regions through Months 5–6; unvalidated regions show the national curve with an explicit notice).
* **Languages, Locale & Routing (D6):**
  * Launch in **Spanish (`es`, neutral Latin American `1.000`)**, **Portuguese (`pt-BR`, `1.000`)**, and **English (`en`, `1,000`)** using one shared number formatter and `{n}` placeholders (never literal `"1,000"` in copy strings).
  * Path routes: `/{lang}/{iso2}/{region?}/{birth_year}` (e.g., `/es/co/antioquia/1985`), `/request/{iso2}`, `/{lang}/whats-new` (`/es/novedades`, `/pt/novidades`, `/en/whats-new`). Root `/` redirects by `Accept-Language` via Cloudflare Pages `_redirects` with static `/es` fallback; emit `canonical`, `hreflang`, and `sitemap.xml`.
* **Accessibility — WCAG 2.2 AA Target (D5):**
  * Two selectable visual styles honoring `prefers-color-scheme`: **shadcn/ui** (neutral zinc palette, rounded-lg cards, subtle borders; default on light OS) and **Linear-inspired** (dark-mode SaaS, sleek, hairline 1px borders, subtle ambient glow; default on dark OS), chosen via two small wordless animated GIF swatches (localized `aria-label`/`title`, `aria-pressed`), **Projector Mode** (`?theme=projector`) kept as an explicit high-contrast accessibility fallback (large type, high contrast, zero hover reliance), `prefers-reduced-motion` static state, `>= 44×44 px` touch targets, visible focus rings, keyboard-operable timeline, and an **accessible text/table alternative** for the Canvas2D dot crowd. Evaluate **Atkinson Hyperlegible** (SIL OFL 1.1) as primary UI typeface.
* **Proportions First & Honest Uncertainty:**
  * Primary unit is integer ranges per `{n}` (`1,000` or `100` toggle — default confirmed in Phase 0; zero decimals anywhere), rendered as solid (alive), half-tone (epistemic uncertainty band), and dimmed (departed) dots.
  * Show approximate headcounts (`≈ A–B`) **only** when `birth_data_reliable == true` (pre-registered threshold in §2.1), always as an integer range.
  * **Zero Invented Numbers Rule:** No demographic number appears in docs, UI defaults, or share cards unless computed by the pipeline (otherwise letters like `entre A y B`).
* **Per-Cell Provenance, Boundary Harmonization & Disclosures:**
  * Every `(region, birth_year, age)` cell records `CellSource` (`DirectRegional | NationalScaledRegional | ModeledBackcast | UnProjection`), drawn as a continuous **coverage stripe** beneath the timeline.
  * Regions with post-`min_birth_year` border changes (Tocantins 1988, Nunavut 1999, Colombia 1991, France 2016; `socarxiv/a3gtd_v1`) carry `BoundaryHarmonizationNote` metadata.
  * Explicitly disclose projection years after `estimates_end_year` and the origin-mortality assumption for emigrants ("alive anywhere" ≠ current residency).
* **Comparison & `#fragment` Family View:**
  * One-gesture comparisons: *(1)* same year, another place (side-by-side crowds; difference language *"X more of every {n}"*, never counterfactual *"would have survived"*; gap headline suppressed when uncertainty intervals overlap), *(2)* same place 30 years earlier, *(3)* benchmark country overlay.
  * **Family View:** Up to 6 labeled people on one timeline stored exclusively in a versioned, length-capped URL fragment (`#f=v1&…`), which browsers never transmit to servers — while clearly disclosing in UI/privacy docs that anyone holding the link can read it (not encryption). The warm subject dot is **relabelable** (`"Tú"` → `"Mamá"`) to respect grief.
* **Human-Approved Notable Peers (`21+`, `±2` Birth Years — Living & Deceased, D8):**
  * Hidden below age `21` (explained in one calm line).
  * Realistic launch pool: **~1–2 human-approved entries per country × birth year (~1,000–1,500 total at launch, scaling over time)** balanced by gender and field, showing **both living ("still here with you") and deceased (`death_age >= 21`) peers** with regional match badges, **zero cause/manner of death**, a 1-tap **Report / Removal Request** button, and a documented 7-day correction/removal SLA for both living and deceased individuals.
* **Interactive Birthplace Selection:**
  * Visible **"Type your birthplace"** input beside the vector map (country preselected from browser locale), tap-to-select country → Admin-1 specimen view with insets & capital callout pills, `pointerdown` + idle-locale prefetch, all ~195 countries clickable (`/request/{iso2}`), and documented **Disputed Boundaries Policy** (Natural Earth v5+ POV by locale or neutral dashed outline with no label).
* **Pre-Rendered Path Routes, Share Cards & Classroom Kit (D9 — Cloudflare Free-Tier Safe):**
  * **Cloudflare 20k-File & 10 ms CPU Constraints:** Cloudflare Pages / Workers Static Assets Free caps deployments at `20,000` files (blocking naive 60k-file deploys), and Workers Free enforces a `10 ms` CPU ceiling (blocking on-demand `resvg` Wasm PNG rendering at `15–60 ms`).
  * **Zero-Cost Split (`$0/mo`):** A tiny edge Worker (`~1–2 ms` CPU, 100k req/day Free) serves dynamic OG HTML (`<meta property="og:...">`, instant pre-WASM answer, receiver banner) for share routes (`/{lang}/{iso2}/{region?}/{birth_year}` and `/{lang}/w/...` teaser cards), pointing `og:image` to **pre-rendered `1200×630` & `1080×1920` PNGs stored in Cloudflare R2** (no 20k-file cap, `10 GB` free storage — 60k × 40 KB ≈ `2.4 GB` — `10M` reads/mo, `$0` egress) routed same-origin under `/cards/*` so `img-src 'self' data:` stays strictly same-origin. *(Optional scale-up ADR: Workers Paid `$5/mo` + `caches.default` on-demand `resvg`.)*
  * Classroom Kit: Projector Mode + 3 printable ES & PT lesson plans with stable links.
* **Extensible `widget-creator` & Shareable Interactive Widgets:**
  * A dedicated **`/{lang}/widget-creator`** builder lets any visitor create a personalized, shareable link or copy-pasteable sandboxed `<iframe>` embed for an acquaintance, classroom, or article.
  * **Flagship Widget — Cohort Survival Guess-Before-Reveal:** Creator picks an acquaintance's birth year + place of birth (and optional short recipient label/greeting stored **strictly in the `#w=v1&…` URL fragment**, never sent to servers). The recipient sees an inviting single-question widget (*"Out of every 1,000 babies born in [Place] in [Year], how many do you think are still here?"*), submits their intuition via slider/tap, sees **their guess compared calmly against the real integer range** (with half-tone uncertainty dots), and gets a clear CTA to explore their full timeline, compare with family, or **support the project** (opening visible non-profit donation & non-financial contribution options).
  * **1-Tap Multi-Platform Sharing (Zero Social SDKs):** `widget-creator` exposes direct outbound intent links for **WhatsApp**, **Telegram**, **X / Twitter**, **Facebook**, **Email**, plus native **Web Share API** (`navigator.share`) where supported — zero embedded third-party share scripts or tracking pixels.
  * **Visible Supporter & Donation Surface (Zero Embedded Payment Trackers):** Header, footer, widget reveal, and `/request/{iso2}` expose a visible **"Support the project"** button opening a calm modal with **GitHub Sponsors**, **501(c)(3) fiscal sponsor** (Code for Science & Society / HCB, explicitly noting US-only tax deductibility), **Ko-fi / Stripe & PayPal**, and **non-financial support** (CSV data, translations, testing). Buttons are pure outbound links triggered only on click (`rel="noopener noreferrer"`).
  * **Extensible Widget Registry (`WidgetKind`):** Same typed `#w=v1` + static-embed contract supports additional widgets without architectural rewrites: *(1)* `CohortGuess` (flagship), *(2)* `ProgressGuess` (30-year infant-survival intuition quiz for classrooms/newsrooms), *(3)* `RegionCompareCard` (two-place side-by-side embed respecting the non-overlapping CI guard), and *(4)* `FamilyMiniCard` (compact `#f=v1` generational preview).
  * **Privacy & Anti-Abuse Guardrails:** Recipient labels (`<= 24` chars) and notes (`<= 80` chars) are plain-text sanitized (zero HTML/URLs), travel strictly in `#w=v1` (never query strings or server logs), and display a neutral attribution line (*"Shared via link — recipient label comes only from your link"*). `_headers` allows `frame-ancestors *` **only** on `/w/*` widget embed routes while keeping `frame-ancestors 'none'` on the main app.
* **Zero-Third-Party Privacy & Edge-Only Traffic Analytics (D3 Refined, D7):**
  * **No Cloudflare Web Analytics (`beacon.min.js`):** Standard Cloudflare Web Analytics injects third-party JS and fires browser POSTs, violating `script-src 'self'; connect-src 'self'`. Keep Cloudflare Web Analytics **disabled**, include `no-transform` in `/*.html` `Cache-Control` headers so Cloudflare never rewrites HTML, and use **Cloudflare Edge / Zone Traffic Analytics** (dashboard-only proxy logs: requests, top paths, countries, referrers, status codes — zero browser beacons, `$0/mo`).
  * **Zero Third-Party Requests on Page Load:** Strict CSP (`default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`) with `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` on `/*`, and a **scoped override on `/w/*` (`/*/w/*`)** allowing `frame-ancestors *` (without `X-Frame-Options: DENY`) solely so `widget-creator` `<iframe>` embeds function.
  * **Zero-Backend User Feedback & LLM Review Pipeline:** Contextual feedback triggers across every major surface open an accessible `<dialog>` that generates a structured, zero-PII JSON feedback block (auto-tagging surface, language, theme, dot scale, and coarse session event counts from local `monitor.js` — never names/IPs/cookies) submitted on explicit click via pre-filled GitHub Issue URL, Copy JSON, or Download JSON — aggregated via `scripts/review_feedback.py` into an LLM-ready review digest (`docs/reviews/feedback_digest.md`).
  * **Zenodo Reserve DOI & 3-URL Uptime Monitoring:** Reserve the Zenodo versioned DOI *before* compiling release packs so the permanent DOI embeds directly into `manifest.json` and the app footer; configure one free external uptime monitor checking `/`, one deep cohort route, and one `/packs/*` URL every 5 minutes.
* **What's New, Open Dataset & Non-Programmer Contributions:**
  * Multilingual `/whats-new` page (`data/releases/whats_new.json` synced with `CHANGELOG.md`) crediting annual updates, new regions, and community-reported corrections.
  * Open versioned CSV dataset with Zenodo DOI (`CITATION.cff`) and methods note.
  * Non-programmer CSV + source-metadata YAML contribution path validated by `verify-pack`.

### 1.2 Explicit Cuts & Non-Goals (Decision Record Required to Revisit)
* **CUT:** Cohort presence pins & custom `cohort-api` stateful server; `OffscreenCanvas` Web Worker (`CrowdFrame` remains pure so a worker is optional later if profiling demands it); hover magnification lens & 80 ms hover prefetch; premature wire optimizations (RFC 9842 dictionaries, `wasm-split`, nightly `-Zbuild-std`, `slimwasm`); Kani/PMD/custom `xtask` complexity in v1 public CI; custom `u16` delta + `postcard` binary codec before measuring CDN-Brotli JSON (D10).
* **DEFERRED ON A/B TESTING & ADVISOR-REVIEW PATH (D11):** Zero-tolerant $\alpha$-CoDa `85+` tail smoothing (Dong et al. 2025; Lim et al. 2025) and visual **Lifespan Dispersion (IQR 25th–75th percentile)** overlay. Default v1 uses standard published life-table closing methods and a calm epistemic band; test IQR overlay via `?variants=1` in Phase 0 and confirm with our demographer advisor before shipping in v1.x.
* **P2 Roadmap:** Opt-in "Look Ahead" future tail (spline-constrained / UN WPP — never linear extrapolation), opt-in Compositional Lexis & Difference Surface Explorer (`JonMinton/Lexis_Surface_Difference_Maps`, `cimentadaj/lexis_plot`, `BugBunny/APCplot`, `tricolore`), offline PWA. *(Note: Shareable & embeddable widgets moved into v1 via `widget-creator`.)*

### 1.3 Prototype Gate (Phase 0 — Before Any Rust Code)
Before bootstrapping the Cargo workspace, build a disposable, zero-dependency prototype under `prototype/` (exempt from workspace lints and never shipped):
* **Artifact:** `prototype/{index.html,mockup.css,mockup.js,data.js,compute_sample.py,SOURCES.md}`, served locally via `python3 -m http.server -d prototype 8080`.
* **Real Data Rule:** `compute_sample.py` (Python stdlib only) computes a real slice from publicly downloadable official UN WPP 2024 single-year life tables (`1950–2026`, all 10 target countries) plus a pre-1950 Brass-logit historical backcast for Colombia (`1935–1949`, anchored to LAMBdA / DANE 1938 & 1944), logging URLs, vintage, retrieval dates, SHA-256s, and formulas in `prototype/SOURCES.md`. Persistent banner states *"Prototipo de prueba — cifras calculadas de [fuente], pendientes de validación."* Any non-computed placeholder uses letters (`entre A y B`), never fake digits.
* **Usability Sessions:** Test with **8–10 people (at least half aged 60+)** across CO/BR/MX/ES/US + **5 pilot teachers**. Include `?variants=1` to A/B test: `100` vs. `1,000` default dots, third-person vs. first-person plural copy, name candidates, and optional IQR lifespan span visibility (D11).
* **Exit Criteria (`docs/reviews/2026-12-XX-mockup-findings.md`):** Locks default dot count, headline voice & grief copy, name shortlist, v1 feature confirmation, search-beside-map efficacy for 60+ adults, the two style tokens (shadcn zinc / Linear dark), and **go/no-go** (if most older testers find the experience distressing rather than illuminating, revise the concept before Wave 0b).

---

## 2. Scientific Data Pipeline, Pre-Registered Validation & Governance

### 2.1 Authoritative Sources & Pre-Registered Numeric Thresholds (D4)
* **Sources (Official APIs & Bulk First; `rscr` Strictly Fallback):** HMD & STMF (`mortality.org`, CC BY 4.0), USMDB, CHMD, JMD, UN WPP (verified latest vintage), LAMBdA (UW–Madison, verify redistribution terms), HLTDB, IBGE SIDRA API, **`{censobr}`** (Pereira & Barbosa, DOI `10.31235/osf.io/yfq5j` — flagship Brazil enhancement for 1960–2022 state-of-birth census retention & regional completeness calibration), CONAPO CSVs, DANE, INDEC, Eurostat/INSEE/INE/SCB, Natural Earth v5+ POV, Wikidata/Wikipedia. Pin every downloaded artifact in `sources.lock.json` (URL, vintage, retrieval date, SHA-256).
* **Pre-Registered Validation Bars (emitted to `validation.json` + `validation_report.md` on every release):**
  1. **HMD National (6 countries):** `max_abs_error <= 0.5 pp` vs. HMD published cohort tables (`bltcoh_1x1`).
  2. **Non-HMD National (4 countries):** intercensal cohort retention residual vs. IPUMS/`{censobr}` within `<= 2.5 pp` on low-emigration age bands (all residuals published).
  3. **Admin-1 Publication Gate:** minimum `>= 3` validated registry/census anchor decades AND regional residual `<= 3.0 pp`; any region failing this bar is **withheld** to national-only.
  4. **`birth_data_reliable` Rule:** `true` strictly when official vital-registration completeness for that `(region, birth_year)` is `>= 95%` per UN/HMD/NSO completeness assessments; otherwise `false` (headcount suppressed; proportions only).
* **Notables Curation:** Spatial `P625` point-in-polygon Admin-1 tagging (`P131` fallback), exact birth year, living or `death_age >= 21`, zero cause-of-death extraction, gender/field balance, and **fail-closed `data/curation/notables_approved.csv`** requiring human reviewer + date.
* **Two-Layer Timeline Context (`ShockAnnotation` + `HistoricalHighlight`, Colombia Pilot First):**
  * Strictly separate **`ShockAnnotation`** (analytical: detected mortality bend cross-checked with HMD STMF + cited demographic explanation, placed near the curve bend) from **`HistoricalHighlight`** (editorial: 1–3 human-approved contextual events per year/place across `health|disaster|conflict|policy|economy|science|demography`, optional toggleable layer with category chips + accessible list; zero filler for empty years).
  * Governed by `governance/EVENTS_EDITORIAL_POLICY.md` and fail-closed `data/curation/events_approved.csv` (`status = approved`, reviewer, date, `>= 1` source URL + `snapshot_sha256`, complete ES/PT/EN strings, verbatim `evidence_quote` + untrusted-text prompt-injection defense on any offline LLM draft step).
  * Shipped as a separate lazy asset **`events/{iso2}.{hash8}.json`** (CDN-Brotli `<= 80 KB` cap, listed in `manifest.json`, excluded from boot and base country survival packs). Validated end-to-end via the **Colombia Pilot (`Task 2b`, 6–7 days)** before scaling to all 10 countries ([pilot plan](../plans/2026-12-16-colombia-historical-highlights-pilot.md)).

### 2.2 Governance, Credits, Continuity & Rollback
* **Licensing & Credits:** `MIT OR Apache-2.0` (`LICENSE-MIT`, `LICENSE-APACHE`), DCO `Signed-off-by` (no CLA), `CREDITS.md`, `THIRD_PARTY_NOTICES.md`, `governance/DATA_ATTRIBUTION.md` (crediting all data sources + `JonMinton/Lexis_Surface_Difference_Maps`, `cimentadaj/lexis_plot` `10.31235/osf.io/hxy7d`, `BugBunny/APCplot`, `10.31235/osf.io/a3gtd`, `10.31235/osf.io/yfq5j`, Galesic et al. 2009, Piepenbrock et al. 2013, FlowingData), `CODE_OF_CONDUCT.md`, `SECURITY.md`, `PRIVACY.md`, `governance/OPEN_SOURCE_RELEASE_CHECKLIST.md`, `governance/ACCESS_AND_CONTINUITY.md` (2-admin bus-factor rule for domain, DNS, CDN, GitHub org, fiscal sponsor), and `docs/adr/` Architecture Decision Records.
* **Fiscal Sponsor:** Evaluate active 501(c)(3) sponsors (**Code for Science & Society**, **Hack Club HCB**); explicitly state country-by-country deductibility (US 501(c)(3) is deductible in the US only).
* **Atomic Rollback (`governance/UPDATE_PROCESS.md`):** Content-addressed assets on Cloudflare Pages (`manifest.json` pointing to hashed files with `Cache-Control: public, max-age=31536000, immutable`) allow 5-line rollback by restoring the prior `manifest.json` + HTML routes while immutable hashed assets remain cached.

---

## 3. Lean 3-Crate Architecture & Performance Budgets (D10, D12)

Start with **3 focused crates** (split further only if compile time or ownership genuinely hurts):

```text
survivors/
├── prototype/                  # Phase 0 disposable HTML/CSS/JS mockup (exempt from Cargo workspace)
├── Cargo.toml                  # Rust 2024 workspace (3 crates), #![forbid(unsafe_code)]
├── rust-toolchain.toml         # Pinned stable + wasm32-unknown-unknown
├── deny.toml / Cargo.lock      # Committed lockfile + license/crate policy
├── .github/                    # workflows/ci.yml, deploy.yml (Cloudflare Pages), dependabot.yml, templates
├── docs/{specs,plans,reviews,adr}/
├── governance/ / classroom/ / data/{curation,fixtures,releases}/
└── crates/
    ├── survivors-core/  [L0]   # 100% pure (zero I/O/DOM): Lexis math, Brass scaling, CellSource, vintage metadata,
    │                           # routes, #f=v1 FamilyView, comparisons, i18n (ES/PT/EN), CrowdFrame, notables filter
    ├── survivors-data/  [L1]   # Native sync CLI (clap/ureq allowed): real source ingest, Brazil {censobr} enhancement,
    │                           # real-seeded offline SourceTransport twin, validation.json, verify-pack, notables gate, resvg cards
    └── survivors-web/   [L2]   # Thin Leptos WASM CSR (Trunk, strict zero-bloat): visible search + SVG map,
                                # main-thread Canvas2D crowd + a11y table, timeline/coverage stripe, comparisons, FamilyView
```

* **Measure-First Pack Format (D10):** Ship **CDN-Brotli-compressed JSON/GeoJSON** for the walking skeleton and initial launch; adopt a binary codec (`u16` delta + `postcard`) **only if** real measurement misses our user-facing performance budgets:
  * **LCP `<= 2.0 s`** on mid-tier mobile (`4G`), **Initial compressed wire transfer `<= 150 KB`**, **CLS `< 0.05`**, **INP `< 200 ms`**, **`survivors_web.wasm.br <= 300 KB`**.
* **Hosting (D12):** **Cloudflare Pages** (`main` → production, every PR → preview URL for usability & demographer review), `_headers` (CSP, `Referrer-Policy`, immutable hashed cache), `_redirects` (`/` locale redirect + pre-rendered SPA boot).

---

## 4. Verification & Evidence Hierarchy

1. **Human & Domain Evidence (Primary):** Phase 0 usability findings (8–10 participants, half 60+), 5-teacher classroom pilot, external demographer validation review.
2. **Automated Scientific & Engineering CI:** `cargo fmt --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo nextest` (`proptest` + HMD `< 0.5pp` golden checks + real-seeded offline `SourceTransport` twin + adversarial Pablo Escobar/cause-of-death/Malvinas/XSS regressions + `verify-pack` event invariants: fail-closed `approved`+reviewer gate, source URL + `snapshot_sha256`, complete ES/PT/EN strings, year bounds within manifest, `events/{iso2}.{hash8}.json <= 80 KB` Brotli), `cargo deny check`, `trunk build --release`, 20-line Brotli size check, and browser smoke checks (desktop `1440×900`, mobile `390×844`, Projector Mode, WCAG 2.2 AA contrast & keyboard navigation).
