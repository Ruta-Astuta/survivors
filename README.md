# Survivors *(provisional name — testing "Seguimos aquí", "Los de mi año", "Mi generación")*

> *"Of everyone born where and when I was, how many of us are still here?"*

### Try the Live Phase 0 Prototype (No Install Needed)
* **Standard tester view:** **https://ruta-astuta.github.io/survivors/**
* **A/B usability tester view** *(name candidates, headline voice, optional IQR span)*: **https://ruta-astuta.github.io/survivors/?variants=1**
* **Para revisores en español (sin jerga técnica):** [docs/reviews/2026-12-16-propuesta-es.md](docs/reviews/2026-12-16-propuesta-es.md)

*(Hosted on GitHub Pages strictly as the Phase 0 usability prototype; production Rust/WASM deployment targets Cloudflare Pages per [docs/specs/2026-12-16-survivors-design-rev2.md](docs/specs/2026-12-16-survivors-design-rev2.md).)*

[![Seguimos aquí — animated cohort-dot logo](prototype/brand-logo.gif)](https://ruta-astuta.github.io/survivors/)

*Three visual styles — Claude-inspired warm editorial paper (default light), Linear-inspired dark SaaS (default dark), and shadcn/ui zinc (alternate light) — are chosen with small animated colour GIF swatches in the header (no words). Local E2E verification: `cd e2e && npm ci && npx playwright install chromium && npm test`.*

**Survivors** is an open-source, non-profit, zero-tracking demographic web app and citable open dataset. Using real single-year cohort life tables along the **Lexis diagonal** (not misleading period life expectancy), it shows how many people born in your country and region in your birth year remain alive as of the current edition — with honest uncertainty ranges, side-by-side comparisons, a privacy-preserving `#fragment` Family View, and a classroom kit in **Spanish, Portuguese, and English**.

* **Technical specification (Rev 2.1):** [docs/specs/2026-12-16-survivors-design-rev2.md](docs/specs/2026-12-16-survivors-design-rev2.md)
* **Implementation plan (Vertical-Slice):** [docs/plans/2026-12-16-survivors-implementation-plan.md](docs/plans/2026-12-16-survivors-implementation-plan.md)
* **Classroom kit (ES/PT printable lesson plans):** [classroom/es](classroom/es) · [classroom/pt](classroom/pt) · [print stylesheet](classroom/print.css)
* **Architecture Decision Records:** [docs/adr/](docs/adr/) · **Events editorial policy:** [governance/EVENTS_EDITORIAL_POLICY.md](governance/EVENTS_EDITORIAL_POLICY.md)
* **Design system (DESIGN.md standard):** [DESIGN.md](DESIGN.md) (validated with `npx -y @google/design.md lint DESIGN.md`)

---

## Clone, Run Locally & Reproduce the Data

**Prerequisites:** `git`, `python3` (standard library only — zero external Python/Node/Rust packages required for Phase 0), and `curl` (only if re-downloading upstream UN WPP 2024 source archives).

### 1. Clone and Run Locally (30 seconds)
```bash
git clone https://github.com/Ruta-Astuta/survivors.git
cd survivors
python3 -m http.server -d prototype 8080
```
Open `http://127.0.0.1:8080/` (or `http://127.0.0.1:8080/?variants=1`).

### 2. Independently Reproduce `prototype/data.js` From Official UN WPP 2024 Files
Every number shown in the prototype (`CO, BR, MX, AR, ES, US, CA, FR, SE, JP`, birth years `1950–2026`) is deterministically computed from the official UN World Population Prospects 2024 complete single-year life tables (~404 MB combined). To verify from scratch:

```bash
# 1. Download official UN WPP 2024 complete life tables (Both sexes, Medium variant)
curl -fsSL "https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Life_Table_Complete_Medium_Both_1950-2023.csv.gz" \
  -o /tmp/WPP2024_LT_Both_1950-2023.csv.gz
curl -fsSL "https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_Life_Table_Complete_Medium_Both_2024-2100.csv.gz" \
  -o /tmp/WPP2024_LT_Both_2024-2100.csv.gz

# 2. Verify SHA-256 checksums match prototype/SOURCES.md
shasum -a 256 /tmp/WPP2024_LT_Both_1950-2023.csv.gz /tmp/WPP2024_LT_Both_2024-2100.csv.gz
# Expected:
# 7ad8748f4dec567dcfd74fb7161a369e09f6501489c49bce1cd0572c16484058  /tmp/WPP2024_LT_Both_1950-2023.csv.gz
# ca2977c727b77a27548673d82cf065fe10e87162a3e31af5eaa811ea507ce390  /tmp/WPP2024_LT_Both_2024-2100.csv.gz

# 3. Recompute prototype/data.js and prototype/SOURCES.md (pure Python stdlib, ~40s)
python3 prototype/compute_sample.py

# 4. Confirm zero drift in computed survival arrays
git diff --stat prototype/data.js
```
Exact formula, vintage notes, and computed checkpoints are documented in [prototype/SOURCES.md](prototype/SOURCES.md).

---

## How You Can Join & Contribute Today

You do **not** need to be a Rust programmer to make a major impact on this project:

| Role | What We Need Right Now | Where to Start |
| :--- | :--- | :--- |
| **Usability Testers (especially 60+) & Teachers** | Try the Phase 0 prototype and tell us whether `100` or `1,000` dots feels clearer, how the tone lands, and what name resonates. | Open a [**Usability Feedback**](../../issues/new?template=usability_feedback.yml) issue |
| **Demographers & Data Contributors** | Review our [validation plan](docs/specs/2026-12-16-survivors-design-rev2.md#21-authoritative-sources--pre-registered-numeric-thresholds-d4) or prepare a new country/region using a plain **CSV + YAML** submission (no Rust required!). | Read [data/curation/country_submission_schema.md](data/curation/country_submission_schema.md) & open [**Country Data Submission**](../../issues/new?template=country_data_submission.yml) |
| **Translators & Copy/Grief Reviewers** | Review Spanish, Portuguese (`pt-BR`), and English phrasing for warmth, clarity, and grief sensitivity. | Check [CONTRIBUTING.md](CONTRIBUTING.md) |
| **Notable-Peers Reviewers** | Help human-review the balanced living & deceased (`21+`) cohort peers pool (zero cause of death). | See [CONTRIBUTING.md](CONTRIBUTING.md#notable-peers-human-curation) |
| **Rust / WASM Engineers** | Help build the lean 3-crate vertical-slice walking skeleton (`survivors-core`, `survivors-data`, `survivors-web` on Leptos + Canvas2D + Cloudflare Pages). | Read [CONTRIBUTING.md](CONTRIBUTING.md) & [Implementation Plan](docs/plans/2026-12-16-survivors-implementation-plan.md) |

---

## Repository Structure

```text
survivors/
├── prototype/           # Phase 0 disposable HTML/CSS/JS mockup + real UN WPP 2024 slice
├── classroom/           # Printable ES/PT lesson plans + print.css
├── docs/
│   ├── adr/             # Architecture Decision Records 0001–0005 (0006–0007 reserved for Gate S)
│   ├── specs/           # Active design specification (Rev 2.1)
│   ├── plans/           # Staged vertical-slice implementation plan
│   └── reviews/         # Fresh-eyes & best-practices reviews + Spanish proposal
├── governance/          # Governance, fiscal sponsor, data attribution, boundaries, events editorial policy, update & release policies
├── data/
│   ├── curation/        # Non-programmer CSV submission schema & human curation ledgers
│   └── releases/        # Structured What's New feed (whats_new.json)
├── scripts/             # Helper scripts (size check, docs hygiene gate, feedback digest, trunk bootstrap)
└── .github/             # Issue templates, PR checklist, Dependabot config
```

---

## Pre-Launch Placeholders (`TODO — assign before public launch`)

Per our open-source transparency policy, the following items are intentionally marked pending until confirmed:
* [ ] `TODO — assign before circulation`: Named Lead Maintainer, Demographer Advisors, and Copy/Grief Reviewer in [governance/GOVERNANCE.md](governance/GOVERNANCE.md).
* [ ] `TODO — confirm before launch`: Active 501(c)(3) fiscal sponsor URL in `.env.example` and [governance/NONPROFIT_SETUP.md](governance/NONPROFIT_SETUP.md).
* [ ] `TODO — confirm before launch`: Production custom domain and named privacy-friendly form/analytics endpoints in [PRIVACY.md](PRIVACY.md).
* [ ] `TODO — decide after Phase 0`: Final project name (post-usability & trademark check).
* [ ] `TODO — verify before enabling`: HCB fiscal sponsorship + GitHub Sponsors (fiscal host Hack Club) then uncomment `.github/FUNDING.yml`; see `docs/reviews/2026-12-17-sponsorship-platforms.md`.

---

## Credits & License

* **Code License:** Dual-licensed under [MIT](LICENSE-MIT) OR [Apache-2.0](LICENSE-APACHE) at your option.
* **Third-Party Notices:** See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for dev-only tooling and design/pattern credits.
* **Data & Research Attribution:** See [CREDITS.md](CREDITS.md) and [governance/DATA_ATTRIBUTION.md](governance/DATA_ATTRIBUTION.md).
* **Privacy & Security:** See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).
