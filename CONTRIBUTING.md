# Contributing to Survivors

Thank you for helping build an open, scientifically honest, and humane demographic resource. Contributors from **demography, education, translation, accessibility, design, and Rust/Web engineering** are equally welcome.

---

## 1. Quick Start (No Special Tooling Required)

### Try or Edit the Phase 0 Prototype (HTML/CSS/JS + Python 3 stdlib)
```bash
git clone https://github.com/Ruta-Astuta/survivors.git
cd survivors
python3 -m http.server -d prototype 8080
```
Open `http://127.0.0.1:8080/` (or `http://127.0.0.1:8080/?variants=1` for A/B testing).

To re-run the real UN WPP 2024 computation script from official `.csv.gz` inputs (see `prototype/SOURCES.md` for URLs & SHA-256 hashes):
```bash
python3 prototype/compute_sample.py
```

### Rust / WASM Workspace (Starting in Wave 0b)
Once Wave 0b lands the 3-crate Cargo workspace (`survivors-core`, `survivors-data`, `survivors-web`), standard Rust tooling is all you need:
```bash
rustup target add wasm32-unknown-unknown
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```
You will **never** need proprietary tools, accounts, or machine-specific scripts to build, test, or submit a pull request.

---

## 2. Standard Pull Request Workflow & DCO Sign-Off

1. Fork the repository and create a topic branch from `main` (`git checkout -b feat/short-description`).
2. Keep pull requests focused and small.
3. **Developer Certificate of Origin (DCO — no CLA):** Sign off your commits with `git commit -s` (adds `Signed-off-by: Your Name <you@example.com>`).
4. Ensure tests, formatting, and docs/credits checks pass locally — run `python3 scripts/check_docs.py` (Python 3 stdlib only) when touching docs, governance, ADRs, classroom files, or credits.
5. Open a Pull Request using `.github/PULL_REQUEST_TEMPLATE.md` and link the relevant issue.

Look for issues tagged **`good first issue`** or **`help wanted`** to find well-scoped entry points.

---

## 3. Non-Programmer Contributions (Demography, Countries, Translations, Curation)

### A. Add a New Country or Subnational (Admin-1) Dataset via CSV
You do **not** need to write Rust to add a country or improve regional life tables:
1. Follow the column and provenance rules in [data/curation/country_submission_schema.md](data/curation/country_submission_schema.md).
2. Open a [**Country Data Submission**](../../issues/new?template=country_data_submission.yml) issue (or PR) attaching your CSV, source URLs, dataset vintage, license/redistribution notes, and SHA-256 checksums.
3. Our automated validator (`verify-pack`) checks monotonicity, bounds, birth-share sanity, and validation residuals before publication.

### B. Notable-Peers Human Curation
All notable peers shown in the `21+` Shared Memory panel must pass **human sign-off**:
* Include **both living and deceased (`death_age >= 21`)** figures balanced across gender and fields.
* **Never** include cause or manner of death.
* Every approved entry records a reviewer name and date in `data/curation/notables_approved.csv`.

### C. Usability Testing, Translations & Accessibility
* Spanish (`es`), Portuguese (`pt-BR`), and English (`en`) copy must use **proportions-first difference language** (never counterfactual phrasing like *"would have survived"* and never decimals in survival counts).
* Never put invented numeric demographic examples in docs, mockups, or UI strings — use computed pipeline outputs or letters (`entre A y B`).

### D. Governance, ADRs & Classroom Kit
* Start with [governance/EVENTS_EDITORIAL_POLICY.md](governance/EVENTS_EDITORIAL_POLICY.md) for event curation rules; architecture decisions live in [docs/adr/](docs/adr/); printable Spanish/Portuguese lesson plans live in [classroom/es/](classroom/es/) and [classroom/pt/](classroom/pt/) with [classroom/print.css](classroom/print.css).
* Classroom files must cite stable routes (`/{lang}/{iso2}/{region?}/{birth_year}`, `?theme=projector`), avoid invented demographic numbers, and never use counterfactual wording.
* Run `python3 scripts/check_docs.py` (and `--self-test`) before opening a PR that touches these files. ADRs `0006` and `0007` are reserved for Gate S and must not be created early.

---

## 4. Environment Variables

Copy `.env.example` to `.env` only when running optional live upstream downloads (e.g., HMD credentials) or configuring build-time third-party privacy endpoints. **Never commit `.env` or real credentials.**

---

## 5. Community Standards

All participation is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). Report security vulnerabilities privately via [SECURITY.md](SECURITY.md).
