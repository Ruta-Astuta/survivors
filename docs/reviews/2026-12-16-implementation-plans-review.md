# Survivors: Review of the Current Implementation Plans and the Enhanced Lexis Proposals

**Date:** 2026-12-16  
**Reviewed:**
- `docs/plans/2026-12-16-survivors-implementation-plan.md` (Rev 2): the implementation plan
- `docs/plans/2026-12-16-colombia-historical-highlights-pilot.md` (Rev 2.1, committed), plus the untracked earlier proposal `docs/plans/2026-12-16-historical-highlights-colombia-pilot.md`
- `docs/plans/2026-12-17-enhanced-lexis-functionality-proposals.md`: the enhanced Lexis proposals

**Checked against:**
- the spec `docs/specs/2026-12-16-survivors-design-rev2.md`;
- the branch `feat/wave-0b-walking-skeleton` @ `a4c1ccc`: `docs/plans/state.md`, `survivors-core/src/{lexis,types,vintage}.rs`, `survivors-data/src/{ingest_real,hmd_check}.rs`, `prototype/compute_sample.py`;
- the compiled pack `crates/survivors-web/packs/CO.json`.

**Method:**
- Read every plan.
- Recomputed figures from `CO.json`. They are UN WPP 2024 values with provisional bands, so they illustrate the problems below; they are not results to publish.
- Measured the size of the build output.
- Checked what HMD actually publishes.

---

## Verdict

The plans are unusually strong on safety, privacy and engineering hygiene:

- fail-closed curation gates, with pinned adversarial tests (Escobar, Malvinas, XSS, PII);
- vintages read from a manifest, and SHA-256 source pins;
- a strict content-security policy (CSP);
- test-first development, with an independent code review whose 10 critical and important findings were fixed and recorded.

Most of the earlier fresh-eyes review has been absorbed.

The weakness is the **order of work**. The plan widens scope (10 countries, a highlights pilot, a widget creator, now a Lexis explorer) before its central scientific claim is proven. Three pillars do not hold as written:

1. **The HMD validation bar cannot be run as specified.** HMD publishes no cohort life tables for the USA or Canada, and for Spain and Sweden only for cohorts born before 1935.
2. **The uncertainty bands users see are hand-set constants.** These are the invented numbers the project bans everywhere else.
3. **The schedule assumes parallel work nobody is staffed for.** Four parallel streams are planned, but only one part-time engineer is listed, and the Phase 0 human gate has been skipped.

The enhanced Lexis proposal has the right core idea: weight the picture by people, not by cells. But its headline example is contradicted by the project's own Colombia data, and its age-band chart would mislead as specified. Ship P1 (with the fixes in §4), test P2 as a replacement for the current timeline encoding rather than an addition, and defer the surface explorer.

---

## 1. Where the project stands

| Plan item | Status (from `state.md` and the code) | Note |
| :--- | :--- | :--- |
| Task M, steps 1–3 (prototype) | Done, live on GitHub Pages | Step 4 (human sessions and the go/no-go call) is still open. The plan made it the gate before Wave 0b. |
| Task 0 (workspace, CI, headers) | Done | — |
| Task 1 (walking skeleton) | Done with Colombia, using UN WPP data | The DoD's "1 real HMD-verified country (≤ 0.5 pp)" was **not** met; the HMD check moved to Task 2. |
| Pack size | `CO.json`: 406 KB raw, 38 KB Brotli-11 (`state.md` reports 57 KB at its own compression level) | Supports the JSON-first decision (D10). |
| WASM size | Cargo release build: 1.44 MB raw, **242 KB Brotli-11** before wasm-bindgen/wasm-opt | Within the 300 KB WASM gate, but see §3.1. |

---

## 2. P0: fix before Wave 1 widens scope

### 2.1 The HMD ≤ 0.5 pp bar can't be run as written

Spec §2.1 sets the bar as `max_abs_error <= 0.5 pp` against **HMD cohort tables (`bltcoh_1x1`)** for all six HMD countries. HMD's data-availability table shows:

| Country | Period tables | Cohort tables |
| :--- | :--- | :--- |
| USA | 1933–2024 | **none** |
| Canada | 1921–2023 | **none** |
| Spain | 1908–2023 | 1908–1932 cohorts only |
| Sweden | 1751–2025 | 1751–1934 cohorts only |

For cohorts born in 1926 or later, at most a handful of old Spanish and Swedish cohorts can be checked this way, and none born after 1934. Japan and France are listed on the same page; check them too.

**Fix:**
- Build the reference cohort survival from HMD's cohort-specific inputs (deaths and exposures by Lexis triangle, or its cohort death-rate series) for every cohort from 1926, and compare against that.
- State which question each comparison answers:
  - **Data agreement:** do WPP-derived curves match HMD-derived curves?
  - **Method accuracy:** how far is the diagonal approximation (§2.5) from the cohort-specific reference?
- Make this the first deliverable of Task 2, before the other nine countries are added.

### 2.2 The bands shown to users are invented

`provisional_base_half_width` (`ingest_real.rs:394`) hard-codes the band half-width as a fraction of the cohort:

| Cohorts | Half-width |
| :--- | :--- |
| HMD countries, born 1950 or later | 0.004 |
| Others, born 1975 or later | 0.008 |
| Others, born 1950–1974 | 0.014 |
| Colombia, born 1945–1949 | 0.020 |
| Colombia, born before 1945 | 0.026 |

Projection years add 0.003. `compute_lexis_cohort` applies the half-width as a **constant ± around S at every age**. In `CO.json`, the 1950 cohort's band is ±14 per 1,000 at every age from 1 to 73, and ±17 once projection years begin. These ranges reach users as half-tone dots and "entre A y B" text, which is exactly what the Zero Invented Numbers rule forbids.

Two further problems:

- **The two builds disagree.** The prototype widens the band with age (`eff_hw = hw * (0.4 + 0.6*(age+1)/max_age)`, `compute_sample.py:231`), but the Rust core does not. The same cohort therefore shows different ranges in the two builds.
- **The fix is promised but not planned.** `prototype/SOURCES.md` promises that "Wave 1 replaces these with empirical … bounds", but Task 2 in the plan does not list that work.

**Fix:** make "empirical bands" a named Task 2 deliverable, with a method agreed with the demographer advisor:

- **Use scenarios, not a ± offset.** Represent uncertainty as low and high *rate scenarios* (two q schedules) rather than an offset around S. Losses, gaps and comparisons computed within one scenario then stay internally consistent; a ± offset makes a difference of two bounds twice as wide as it should be.
- **Calibrate WPP-only countries** from the observed WPP-versus-HMD residuals in the six HMD countries, by age band and era.
- **Bound the Brass backcasts** by the spread between alternative anchors (LAMBdA, DANE, HLTDB).
- **Label the current bands "provisional"** everywhere they appear until this lands, the preview URL that demographers will see included.

### 2.3 Source labels are wrong for national curves, and one year late

**No label exists for national data.** `compute_lexis_cohort(..., is_regional_direct = spec.is_hmd_tier1, ...)` labels all **3,885** WPP-estimated cells of the *national* Colombia curve `national_scaled_regional`. An HMD country would be labeled `direct_regional`. Neither curve is regional. Separately, WPP's 1950s–1970s figures for Colombia are largely model-based (registration was incomplete), so the coverage stripe should not present them like registered data.

**Each value is labeled by the wrong year.** A value is labeled by the calendar year at the *end* of its age interval (`lexis.rs:61-63`), but it was computed with the rate from the year before. The 1949 cohort's survival to age 1 comes entirely from the *modeled* 1949 infant mortality (133 per 1,000), yet it is labeled as a WPP estimate. Only 120 cells in the whole pack carry `modeled_backcast`.

**Fix:**
- Split the label into two fields: *geography* (national / regional direct / regional scaled) and *data status* (registered / model-based estimate / backcast / projection).
- Label each rate by the year it comes from.
- When a survival value is shown with a source, report the weakest source along the cohort's history up to that age.

### 2.4 Cohorts born before 1950 are missing for 9 of 10 countries

The spec promises cohorts from 1926, and half of the usability testers are 60 or older. But the skeleton and the prototype start at 1950 everywhere except Colombia (1935), because WPP begins in 1950. HMD covers the USA only from 1933, so US cohorts born 1926–1932 lack their earliest years. Mexico, Brazil and Argentina need backcasts like Colombia's.

**Fix:** in Task 2, list for every country the pre-1950 source and the first supported birth year, and show "not yet available" for earlier years, never a silent gap.

### 2.5 The Lexis diagonal is off by half a year (measure it)

`S(c,a) = Π(1 − q_{k, c+k})` uses the period rate at age *k* in year *c+k*. That rate mixes cohort *c* with cohort *c−1*; cohort *c*'s year of age *k* actually spans calendar years *c+k* and *c+k+1*. Averaging `q_{k,c+k}` and `q_{k,c+k+1}` centres the estimate on the right cohort. The error matters where mortality changes fast: 1940s–1960s Latin America, and COVID.

**Fix:** compute both variants against the HMD-derived reference (§2.1), keep the better one, and record the choice in an ADR.

### 2.6 The human gate was skipped, and the schedule assumes staff that isn't listed

**The gate was skipped.** The plan says Wave 0b starts only after Phase 0 sessions pass go/no-go, yet Tasks 0–1 are done with the sessions still open. That is fine for infrastructure. But Wave 1 onward builds exactly what Phase 0 exists to decide: default dot count, name, voice, widget flow, notables and highlights. **Fix:** state which tasks are blocked until the findings exist.

**The schedule needs parallel staff that isn't there.**
- The wave diagram adds up to about 9 weeks only if Wave 1's four tasks (and Wave 3's two) run in parallel.
- Added serially, the task estimates come to **58–67 working days: 12–13 weeks full-time**.
- The People table lists one lead maintainer at 8–10 weeks *part-time*, and no events editor.
- AI agents can run coding streams in parallel, but every stream converges on the same human reviewers.

**Fix:** re-plan in human-hours per week.

**The review budgets are thin for gates meant to prevent harm:**
- **Notables:** 1,000–1,500 entries in 15–25 hours is under 2 minutes per person, living people included.
- **Events:** 60–120 approved events, each with three-language copy, source checks and dual review on conflict items, in 6–12 hours is **3–12 minutes per event**. With realistic hours, the pilot's own no-scale trigger (more than 15 hours) will fire by design.

**Fix:** add an events-editor role, budget 15–30 minutes per approved event, or cut the targets.

### 2.7 Test fixtures could breach data licenses

Task 2 commits "trimmed real fixtures … sliced directly from real downloaded upstream files" for WPP, HMD, LAMBdA, HLTDB, **IPUMS**, IBGE/CONAPO, Natural Earth and Wikidata, all into a public repository. The licenses differ:

- **IPUMS** terms forbid redistributing microdata.
- **LAMBdA**'s terms are still marked "verify".
- **ACLED and EM-DAT** restrict redistribution; the highlights pilot uses both.

**Fix:**
- Commit real slices only from sources whose licenses allow redistribution: HMD (CC BY 4.0), WPP (CC BY 3.0 IGO), Natural Earth (public domain) and Wikidata (CC0).
- Use synthetic fixtures in the real schema for the rest, and run real-data tests in a job that fetches pinned files at test time.
- Drop `WireTwinServer`, the loopback fault injector. CI should never touch the network; pinned files plus their SHA-256 checks are enough.

---

## 3. Other plan findings (P1)

### 3.1 The budgets contradict each other

"Initial compressed transfer ≤ 150 KB" cannot hold for a client-rendered app whose WASM alone is allowed 300 KB. Today's Cargo build is already 242 KB Brotli-11 before wasm-opt.

**Fix:**
- Define "initial transfer" as the bytes needed before the answer appears on a shared route (pre-rendered HTML, CSS and font).
- Budget the WASM separately.
- Measure the bytes the preview actually serves (request it with `Accept-Encoding: br`), not local `brotli -9`.

### 3.2 Make the rate surface the canonical data pack

Today each pack stores S (three floats plus a source string) for every cohort-age point: 406 KB raw for Colombia. The period rate matrix (ages × calendar years) contains everything needed to compute every cohort curve. It is also exactly what the enhanced Lexis surface needs.

**Fix:**
- Ship one rate matrix per country, plus its low/high scenario matrices (§2.2) and a run-length provenance list.
- Let `survivors-core` compute curves on the client; it already does that math.
- One asset then serves the cohort view, P1, P2 and P3, with no separate `surface/{iso2}.json`.
- Measure the size before deciding, as D10 requires.

### 3.3 Splice rules are missing

Three kinds of splice need a written rule:
- backcast → WPP at 1950;
- HMD → WPP projections after HMD's last year;
- national → regional.

**The Colombia splice already shows a kink.** Infant mortality falls about 7 per 1,000 a year across 1944–1950: from 170 to 127, the result of interpolating life expectancy at birth (e0) linearly from 42.5 to 48.3. After 1950 it falls about 3 per 1,000 a year (127 to 112 by 1955). The faster 1940s decline may be real (antibiotics, DDT), but it should be a documented choice checked against LAMBdA's own 1945–1955 values. Otherwise the planned mortality-bend detector (`ShockAnnotation`) will find the splice and try to explain it.

**The anchors aren't traceable.** The 1935 anchor (e0 = 36.2) has no stated source. All three anchors live as constants in code (`ingest_real.rs:19`) rather than as pinned entries in `sources.lock.json`.

**The model choice is unstated.** The Brass model is level-only (one parameter, keeping the 1950 age pattern). That is reasonable; say so in the methods note.

### 3.4 The HMD checker passes trivially

`check_hmd_cohort_accuracy` passes whenever at least one age overlaps. A curve containing only age 0 (S = 1) passes. **Fix:** require full overlap across a declared age span.

### 3.5 A units hazard

`half_width_pp` is a fraction (0.014 means 1.4 pp), while `threshold_pp` in `hmd_check` is in percentage points (0.5 means 0.5 pp): the same suffix, 100× apart. **Fix:** introduce newtypes (`Prob`, `PctPoints`) before Task 2 multiplies the call sites.

### 3.6 Validation bars need methods, not only thresholds

Two bars name a threshold but no method:
- "≤ 2.5 pp intercensal residual on low-emigration age bands";
- the Admin-1 gate (at least 3 anchor decades and ≤ 3.0 pp).

Both need the details written down before they run: which ages, which census-coverage correction, how age heaping and emigration are handled. In Colombia, the ages with the least emigration (children) are also the most undercounted in censuses. **Fix:** write the method with the demographer advisor *before* running it; otherwise the bar is not pre-registered.

### 3.7 Colombia highlights pilot: take it off the critical path and trim its sources

The pilot builds an optional layer, yet it competes in Wave 1 for the same scarce review time as the core pipeline. Several of its sources cover only a sliver of a 1935–2026 timeline while adding setup or licensing work:

- **GDELT:** event data begin in 1979, and access requires a Google Cloud project.
- **ACLED:** Colombia data begin in January 2018, and redistribution is restricted.
- **UCDP:** begins in 1989.

**Fix:**
- Pilot with Wikipedia/Wikidata, DANE, INS/PAHO, DesInventar and CNMH; keep the rest for verification only.
- Schedule the pilot after Task 2's science gate.
- Two near-identical pilot files sit in `docs/plans/`. The untracked one is the earlier proposal and still describes a `.bin` asset; mark it superseded or move it to `docs/reviews/`.

### 3.8 Ship only the flagship widget in v1

Task 6b builds four widget kinds, iframe embeds and six share targets in 4–5 days, before Phase 0 shows whether guess-before-reveal works for older users. **Fix:** ship `CohortGuess` only; the other three duplicate the Compare and Family views.

### 3.9 Decide region lineage before Task 5

The Piccard-inspired lineage model is a correctness requirement, not polish. Someone born in 1960 in what is now Tocantins was born in Goiás, so that cohort's early-life series is Goiás's. **Fix:** make a minimal version (region id, valid years, parents/children) a Task 5 prerequisite, and defer the lineage strip in the UI.

---

## 4. The enhanced Lexis proposals

The idea that matters, people-weighted encoding, is right and fits the product's "of every 1,000" language.

**Keep these parts of the proposal:**
- its guardrails: no smoothing without sign-off, hatched projection years, never colour alone, a persistent legend;
- the "do not build yet" list;
- the Piccard "what not to borrow" section.

The specific problems follow.

### 4.1 The headline example contradicts the project's own data

From `CO.json`, the Colombian cohort born in 1950 (age 76 in 2026):

| Age band | Deaths per 1,000 born |
| :--- | :--- |
| 0 | 127 |
| 1–4 | 61 |
| 5–14 | 21 |
| 15–29 | 28 |
| 30–44 | 39 |
| 45–59 | 61 |
| 60–74 | **155** |
| **Total by 76** | **507** |

Of those 507 deaths, 187 (**37%**) happened before age 5. That contradicts the proposal in four places:

- **§3's accessibility sentence** says "la mayor parte de las pérdidas de la generación de 1950 ocurrió antes de los 5 años". Under-5 deaths are 37% of the losses, not most of them.
- **The same sentence** says the highest rate is at age 80, but this cohort hasn't reached 80.
- **Test scenario 1** says infancy dominates the losses. With the proposed bands it doesn't: 60–74 is larger.
- **The caption** ("la mayoría de las pérdidas ocurrió antes") is a generic claim, which breaks the computed-copy rule.

**Fix:** generate every sentence like these from computed values for the cohort shown.

### 4.2 Unequal bands distort both views of the toggle

The proposed bands span 1, 4, 10 and 15 years, and "75+" grows with the cohort's age:

- **"Personas" view:** wide bands collect more deaths simply because they are wide. That is why 60–74 wins above.
- **"Tasa" view:** a probability accumulated over 15 years can't be compared with a one-year infant rate.

**Fix:** draw a histogram in which **area** equals deaths, so bar height is deaths per 1,000 born *per year of age*. In rate mode, show each band's *average annual* rate. Per year of age, infancy (127 per 1,000 in a single year) dwarfs ages 60–74 (about 10 per year). That is the paper's real lesson, shown honestly.

### 4.3 Integer rounding to "per 1,000" erases childhood mortality

P3 stores rates as integers per 1,000. For the 1990 Colombian cohort, **8 of its 36** annual rates (ages 6–13) would round to zero. Across cohorts born 1970–2025, **21%** of Colombia's rates would. The colour scale would then show "no mortality" for most of childhood, and it would be worse for low-mortality countries such as Japan or Sweden. **Fix:** store rates per 100,000, or on a log scale.

### 4.4 Width modes 2 and 3 need population data the plan doesn't ingest

Widths relative to a reference cohort or year need cohort sizes (WPP population by single age and year), and for Latin America before about 1980 those are estimates. **Fix:** ship modes 1 (equal cells) and 4 (each cohort relative to itself), which need only rates; add modes 2–3 once population data is ingested and validated.

### 4.5 Difference surfaces: use log ratios

Absolute differences in q are dominated by old ages. **Fix:** compare surfaces on log rates, so that improvement at age 5 and at age 85 read on the same scale.

### 4.6 "Is my generation unusual?" needs matched ages

The example in §7.4 ("entre las más longevas") compares cohorts that are different ages today; younger cohorts haven't had the chance to be long-lived. **Fix:** rank cohorts by survival to the *same* age.

### 4.7 Housekeeping

- **Old crate name and unconfirmed brand.** The proposal targets `cohort-web`, the old crate name (it is `survivors-web` now), and is titled "Seguimos aquí" before Phase 0 has chosen a name.
- **A naming collision is coming.** `SurvivalCell` is a survivorship *point* at an exact age, while P3 introduces Lexis *cells* (age × cohort areas). **Fix:** rename the type before P3 lands to avoid a permanent naming collision.

### 4.8 Sequencing

- **P1:** mock it in the prototype now. It is cheap, uses data the app already has, and may answer "isn't this morbid?" better than the timeline does. Test it in the Phase 0 sessions, then build it in Task 6.
- **P2:** test it *against* the current timeline, not alongside it.
- **P3–P6 and the Piccard views:** after launch, if teachers ask for them.

---

## 5. Recommended order from here

| Step | Contents | Exit check |
| :--- | :--- | :--- |
| **1. Science gate** (≈ 1–1.5 weeks, before Task 2's breadth) | §2.1 HMD reference · §2.2 scenario bands · §2.3 provenance split · §2.4 pre-1950 sources · §2.5 diagonal choice · §3.2 pack format · §3.3 splice rules | Spain and USA curves checked against HMD-derived references; Colombia bands derived, not hand-set |
| **2. Phase 0 sessions** (human, in parallel with step 1) | Include P1 and the "provisional" band label | Findings document with go/no-go |
| **3. Breadth** | Task 2 (10 countries, national) · Task 3 (notables, realistic hours) · Task 4 | Validation report v0 published |
| **4. Regions** | Task 5 with the minimal lineage model | At least 4 countries clear the Admin-1 bar |
| **5. Experience** | Task 6 with P1 · Task 6b (`CohortGuess` only) · Task 7 | Launch gates green |
| **6. After launch** | Trimmed highlights pilot · P2 test · P3/P4 if teachers ask | Teacher pilot feedback |

---

## Sources checked for this review

- HMD data availability (period and cohort table coverage by country): <https://www.mortality.org/Data/DataAvailability>
- ACLED country and period coverage (Colombia from January 2018): <https://acleddata.com/knowledge-base/country-time-period-coverage>
- All other figures were computed from `CO.json`, the build output and the files cited inline.
