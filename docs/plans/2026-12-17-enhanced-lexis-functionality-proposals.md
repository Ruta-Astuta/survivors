# Seguimos aquí — Enhanced Lexis Functionality: What to Add and How

**Date:** 2026-12-17
**Source paper:** Cimentada, Klüsener & Riffe (2019/2020), *Exploring the Demographic History of Populations with Enhanced Lexis Surfaces*, SocArXiv `hxy7d` · *Demographic Research* 42(6):149–164, DOI `10.4054/DemRes.2020.42.6` (CC BY 3.0 DE).
**Status:** Proposal for review. Turns the spec's P2 placeholder ("Compositional Lexis & Difference Surface Explorer") into a concrete, staged design.
**Scope:** Viewer-facing functionality for `cohort-web` (and later the Rust app); no new runtime backend, no third-party requests.

---

## 1. What the Paper Actually Contributes

1. **Width encodes cohort size, color encodes rate.** Each age–cohort (AC) cell of a Lexis surface gets its width proportional to the mean size of that cohort at that age, while color shows mortality (or another indicator). In conventional surfaces every cell has equal area, so the high-mortality upper-right (old age) dominates visually even though few people reach it. With width = people, early-life mortality takes the visual weight it had in reality.
2. **Four standardization choices** (their Shiny tool): (1) equal cells (conventional); (2) relative to a chosen **reference cohort**; (3) relative to a chosen **reference year**'s largest cohort; (4) each cohort relative to **its own maximum** (only cohorts followed from birth; drops the upper-left corner). Option 4 shows attrition/ageing; options 2–3 make cross-cohort size differences visible (Easterlin-style questions).
3. **Indicators & processing:** cohort mortality rates, sex differences, first-order differences (change over cohorts); raw vs 1D P-spline smoothed rates; sequential color scales; export. Future indicators: fertility and migration.

For Survivors, the key idea is not "add a heatmap" — it is **people-weighted visual encoding**. The 1,000-dot crowd already does this for one moment in time; the missing pieces are (a) age-of-death weighting and (b) a Lexis view for teachers, journalists and demographers.

---

## 2. Functionality Proposals

### P1 — "¿A qué edades se perdió la generación?" (main audience; low effort, v1.x)

**What the viewer gets:** a compact, optional chart/module in the cohort view that answers the paper's headline point with data already shipped. For the selected cohort, show an age-band breakdown of the people who are no longer here (e.g., 0, 1–4, 5–14, 15–29, 30–44, 45–59, 60–74, 75+). Each bar's length = deaths per 1,000 born in that band, computed from the survival curve: `loss(band) = S(a_start) − S(a_end)`.

**The key toggle:** *"Ver como tasa"* (age-specific mortality rate q_x — the conventional view) ↔ *"Ver como personas"* (deaths per 1,000 born in each band — the enhanced view). The same bands reorder visibly: old age has the highest rates, but infancy or midlife often accounts for more actual losses in historical cohorts. One toggle makes the paper's perceptual argument land without a Lexis diagram.

**Additions:** overlay the cumulative "share departed" line; add a one-sentence plain-language caption; mark bands inside projection years; keep zero decimals; use integer ranges from `[s_low, s_high]` when bands are uncertain.

**Data/effort:** none new — derived from `Survivors` survival arrays; tiny UI + view-model work.

**Guardrails:** age-band cut-offs fixed and documented; if the cohort is younger than the last band, label "hasta hoy (2026)"; never imply cause of death.

---

### P2 — Survivor-width "generation ribbon" on the timeline (main audience; low–medium effort, v1.x)

**What the viewer gets:** the horizontal survival timeline gains a band whose **thickness at each age/calendar year = survivors per 1,000 born** (narrowing from 1,000 to today's range), colored by the same alive/uncertain/departed grammar or by q_x. Scrubbing the age slider visibly narrows the ribbon; a companion counter shows "quedan X de cada 1,000". This is option 4 of the paper ("each cohort relative to its own birth size") reduced to one cohort and made legible for non-experts.

**Additions:** optional cohort-size margin above the chart (see P5) once reliable birth counts exist; hover/tap readout "age a · year y · survivors · mortality rate"; print/export view for classroom handouts.

**Data/effort:** derived from existing survival data; SVG/Canvas strip + interaction; no new source.

---

### P3 — Enhanced Lexis Surface explorer ("Superficie de generaciones", research/teacher mode; medium effort, v1.2)

**What the viewer gets:** a lazy-loaded second view (tab under "Explorar más" or route `/{lang}/{iso2}/surface`, never the landing page) rendering the full age × calendar-year plane for one country:

- **Cohorts as diagonal bands**, split into AC cells. **Cell width = survivors per 1,000 born at that age** (proportions-first: always relative to the cohort's own birth size, so no dependence on unreliable absolute birth counts; absolute headcounts appear only in tooltips where `birth_data_reliable`).
- **Width mode toggle** (the paper's first three + own-max):
  1. *Celdas iguales* (conventional — the comparison baseline);
  2. *Relativa a una generación de referencia* (pick birth year; normalizes so the reference cohort's widest cell = 0.9 width; auto-rescale if any cell exceeds 0.95 to avoid overlap, exactly as the paper describes);
  3. *Relativa a un año de referencia* (largest cohort in that calendar year = 0.9);
  4. *Cada generación relativa a sí misma* (1,000 at birth → survivors; default, no upper-left incomplete cohorts).
- **Indicator selector** (v1.2 keeps only indicators we can compute honestly from validated data):
  - *Tasa de mortalidad por edad y año* (q_x per 1,000 from the period/cohort matrix) — sequential scale;
  - *Supervivientes de cada 1.000* (share of cohort remaining) — sequential;
  - *Cambio frente a 30 años antes* (first-order difference: q_x(cohort c) − q_x(cohort c−30), integrating the existing "same place, another time" comparison) — diverging scale (improved/worsened) with a zero-centered legend;
  - *Diferencia por sexo* only after `Female/Male` data ships.
- **Hover / keyboard focus on a cell** → tooltip with birth cohort, age, calendar year, survivors per 1,000, mortality rate, cell source tier (`DirectRegional | NationalScaledRegional | ModeledBackcast | UnProjection`), uncertainty range, and a "Ver esta generación" button that switches to the main cohort view.
- **Click a cohort diagonal** → selects that birth year across the whole app (URL state); a vertical/horizontal crosshair ties the surface to the selected calendar year and age.
- **"Comparar con celdas iguales"** toggle: an immediate equal-width ↔ size-weighted morph (snap under `prefers-reduced-motion`) so viewers see the old-age-high-rate block shrink and early-life widen. This is the paper's Figure 1 lesson made interactive.
- **Export:** SVG/PNG with the footer "Datos: UN WPP 2024 · edición 2026 · inspirado en Cimentada, Klüsener & Riffe (2020)" and a permalink encoding all controls.

**Data/effort:** needs the underlying `q_x(age, calendar year)` matrix per country (already in the WPP source; emit a small lazy `surface/{iso2}.json`, roughly a 101×77 integer grid quantized per 1,000 — a few KB compressed). Rendering via Canvas2D + analytic hit-test on the grid (thousands of SVG polygons would be slow on phones); overlay HTML tooltip/ARIA grid. Start with national curves for the HMD countries + Colombia/Brazil/Mexico/Argentina where data is validated; Admin-1 only after regional validation.

**Honesty guardrails:**
- Mark projection years (2024–2026) with a hatch/flag consistent with the coverage stripe; mark Colombia 1935–1949 as `ModeledBackcast`; do not draw cells that are not computed.
- Skip smoothing in the first release (the paper's 1D P-spline over age within year is defensible but opaque and can hide real shocks; add raw/smoothed only with demographer sign-off and visible difference note).
- The width must never suggest absolute population when births are unreliable; it is always "de cada 1.000 nacidos". Absolute totals go only in tooltips where verified.
- Explain both encodings in a persistent two-line legend: *"El ancho de cada franja son las personas que quedaban vivas de esa generación. El color es la tasa de mortalidad a esa edad."*

---

### P4 — Difference & same-cohort small multiples (research/teacher mode; medium effort, follows P3)

**What the viewer gets:**
- *Same cohort, two places:* small-multiple surfaces (same scales) or an A − B difference surface for two countries/regions, with a shared diverging legend. Directly extends the existing "mismo año, otro país" comparison into where the gap lives (infancy vs. old age, before vs. after a shock).
- *Same place, another time as a difference surface:* the "30 años antes" comparison becomes a surface of q_x(c) − q_x(c−30): show whether progress concentrated in early-life survival while adult/old-age schedules converged or lagged. Use difference language only ("X puntos menos por 1.000"), never counterfactual claims.
- Shock annotations (existing sourced `ShockAnnotation`s) can be pinned as subtle markers on calendar years; they explain vertical discontinuities in the surface.

**Guardrails:** only plot differences when both sides are validated/computed; never blend sources silently; keep the same uncertainty/withhold rules as the main app.

---

### P5 — Cohort-size context (Easterlin questions; low–medium effort, needs births data)

**What the viewer gets:** once reliable `B_c` (births) are ingested, add a marginal strip/bar along the calendar-year axis in the cohort view and surface: **how large your generation was relative to neighbours** (absolute or normalized births by birth year). Selecting a cohort highlights its birth-year bar; a tooltip explains in one calm sentence that larger cohorts experience different opportunity structures (Easterlin hypothesis; descriptive context, not a judgment about a person's life).

**Guardrails:** show only where birth data is reliable (`birth_data_reliable`); never imply causal outcomes; in the surface's reference modes, the width shrink already encodes relative cohort size (options 2–3) without needing births data.

---

### P6 — Indicator-layer registry for future fertility/migration (design only; P2)

The paper plans fertility and migration indicators. Survivors should keep the door open **without adding scope in v1**: define the surface data contract as a generic grid `IndicatorGrid { age × calendar_year, value, source, vintage }`, so later validated layers (e.g., WPP asylum/fertility or HMD exposure data) can reuse the same renderer, legend and tooltip. Do not ship fertility/migration layers until an official, licensed, validated dataset and demographer review exist; the main product remains mortality/survival.

---

## 3. Interaction, Accessibility & Performance Requirements

- **One view at a time:** the surface is an optional tab, lazy-loaded; the landing page stays the simple question. Non-expert users never need it.
- **Dual encoding needs user testing:** width + color can fight each other (saturation can beat area). Test the "equal vs weighted" comprehension with 4–5 viewers/teachers; keep widths clearly bounded and the legend always visible. Provide the equal-width baseline toggle.
- **Never color-only:** width, hatching for projections/uncertain cells, tooltip text, and the accessible table alternative. Keyboard: left/right steps cohort, up/down steps age; Enter opens the cohort view; visible focus cell outline.
- **Reduced motion:** the equal ↔ weighted morph snaps instantly under `prefers-reduced-motion`.
- **Accessibility text:** each surface view exports a downloadable CSV/table and a dynamic one-paragraph summary (e.g., "En Colombia, la tasa de mortalidad más alta se da a los 80 años, pero la mayor parte de las pérdidas de la generación de 1950 ocurrió antes de los 5 años.") — only with computed numbers.
- **URL & share:** surface state in the URL; permalink and exported PNG/SVG carry data vintage, country, indicator, width mode and the paper citation.
- **Performance budget:** lazy JSON ≤ ~30 KB Brotli per country for the grid; Canvas2D redraw on interaction only; no work on the landing page; stays inside the 150 KB initial budget.

---

## 4. Suggested Sequence

| Step | Feature | Data needed | Effort | Who it serves |
| :--- | :--- | :--- | :--- | :--- |
| 1 | "¿A qué edades se perdió la generación?" with rate ↔ people toggle (P1) | Existing survival arrays | S | Everyone, classrooms |
| 2 | Survivor-width generation ribbon on timeline (P2) | Existing survival arrays | S–M | Everyone |
| 3 | Enhanced Lexis Surface tab: width modes, q_x + survivors indicators, cell tooltips, link-to-cohort, export (P3) | `q_x(age, year)` grid from WPP/HMD (already in source) | M–L | Teachers, journalists, demographers |
| 4 | Difference surface + same-cohort small multiples (P4) | Validated pairs | M | Analysts, teachers |
| 5 | Cohort-size marginal (P5) | Reliable births `B_c` | S–M | Everyone (context) |
| 6 | Fertility/migration indicator layers via `IndicatorGrid` (P6) | Future validated sources | L (P2 roadmap) | Researchers |

**Do not build yet:** the full surface before the walking skeleton and real data pipeline ship; smoothing; sex-difference surface before `Female/Male` data exists; anything on the landing page. The existing P2 line in the spec can cite this document as the concrete design.

---

## 5. Proposed Plain-Language Copy (ES / EN)

- Module title: **"¿A qué edades se perdió nuestra generación?"** / *"At what ages did our generation pass away?"*
- Toggle: **"Ver como tasa"** ↔ **"Ver como personas"** / *"View as rate"* ↔ *"View as people"*.
- Caption: *"La tasa más alta suele estar en la vejez, aunque la mayoría de las pérdidas ocurrió antes: aquí cada barra son personas de cada 1.000 nacidas, no una probabilidad."*
- Surface intro: *"Cada franja diagonal es una generación. Su grosor muestra cuántas personas siguen aquí a cada edad; el color, la mortalidad a esa edad. Compara con «celdas iguales» para ver cómo cambia la historia."*
- Legend: *"Ancho = personas que quedan de cada 1.000 · Color = tasa de mortalidad (por 1.000)"*.
- Citation footer: *"Inspirado en Cimentada, Klüsener & Riffe (2020), Enhanced Lexis Surfaces. Datos: [fuente] · edición [año]."*

---

## 6. Test Scenarios (design validation)

1. Colombia 1950: infancy band dominates losses despite old-age q_x being higher → the "personas" toggle visibly reorders the story.
2. Colombia 1990 vs. 1950 difference surface: progress concentrated in under-5 mortality; the old-age pattern changes less.
3. Japan or Sweden: later cohorts show compressed early-life losses and a heavier share at very old ages.
4. Small/noisy region (later Admin-1): withheld/pending cell state renders a calm "sin datos validados" pattern, never zero.
5. A projection year (2024–2026) is always hatched/labeled as projection in both width and color modes.

---

## 7. Ideas from Piccard (Dias & Silver, Urban Genome Project — `a3gtd_v1`)

**Source:** `github.com/fabioasdias/piccard`; Dias & Silver, *Visualizing demographic evolution using geographically inconsistent census data* (OSF `a3gtd`, CC BY 4.0; repo has no license — borrow ideas, not code/figures).

Piccard argues against geographic harmonization: interpolating old census units onto new borders creates artificial data points. Instead it builds a spatio-temporal network where each *region-year* is a node, edges link neighboring regions in the same year and intersecting regions across consecutive years, and nodes carry normalized composition histograms. Its interface is organized around four linked questions — **What** (annotated boxplots showing which aspect distinguishes a cluster), **Where** (maps, overall and per year), **How** (Sankey trajectories + transition matrix showing how areas changed category over time), **Who** (detail chart comparing a selected region's band against the global IQR band). The transferable ideas for Survivors:

### 7.1 Region lineage instead of a boundary footnote — high value

Today Survivors reduces boundary changes (Tocantins split from Goiás 1988, Nunavut 1999, Colombia 1991 departments, France 2016 regions) to a `BoundaryHarmonizationNote` tooltip. Piccard's stance suggests a richer, honest alternative: **never pretend borders were fixed; show the lineage**.

- **Data model upgrade:** `RegionEntity → RegionVersion { year_from, year_to, parent_ids, child_ids, geometry, source }`, linked across census epochs by geometric intersection plus the documented split/merge notes (the Piccard network idea applied to provenance). Census anchors in the ingestion pipeline attach to the *historical* region version, not the modern polygon — so validation evidence is auditable and no artificial "harmonized" series is silently produced.
- **UI ("Línea de límites"):** when a selected region has a boundary change, show a compact horizontal lineage strip above the curve (parent → split year → child regions, with tiny boundary thumbnails) and one plain sentence, e.g. *"Tocantins se separó de Goiás en 1988. Para generaciones anteriores, esta zona forma parte de Goiás."* One tap opens the parent region. Before the split, show the parent's real series if available, or the honest national/modeled attribution — never invented numbers.
- This turns the project's biggest data caveat into a visible trust feature, matching Piccard's lesson.

### 7.2 Linked "What / Where / How / Who" views with brushing

Piccard links every panel by shared selection and shared color: click a trajectory ribbon → maps and detail update; colors mean the same thing in every chart.

- Organize the "Explorar más" area around the same four questions: **Qué** (the answer + age-loss breakdown), **Dónde** (map + regional comparison), **Cómo** (timeline/ribbon + Lexis surface), **Quién** (family view + notable peers).
- **Brushing across views:** selecting an age band in the loss chart highlights the matching years/cells on the timeline and surface; selecting a cohort diagonal or map region highlights it everywhere. One shared palette only: alive / uncertain / departed / warm subject / compare — no per-chart colors (also mitigates Piccard's documented color-overload limitation).
- Keep the existing "Fuentes y certeza" dialog as the configuration/provenance panel (Piccard exposes parameters and weights; Survivors exposes source tiers, vintage and uncertainty).

### 7.3 "El río de la generación" — survival alluvial for everyone

Piccard's Sankey trajectories become a single-cohort **survival flow**: nodes at ages 0, 1, 5, 15, 30, 45, 60, 75, 85+; ribbons whose width = survivors per **1,000 born** (solid + half-tone for the uncertainty band); losses peel off at each age band. Reading left to right: 1,000 born → losses at each stage → those still here today. It uses only existing survival arrays, complements the 1,000-dot crowd for people who think in flows rather than grids, and gives the "why early-life mortality matters" lesson from the enhanced-Lexis paper a second, calmer visual home (and a great printable classroom handout).

### 7.4 Distribution context: your cohort against all cohorts ("Who" panel)

Piccard plots the selected region's band against the faded IQR of all regions. Add an optional background band to the cohort view: a grey middle-50% band across all computed birth years for that country (or across the 10 countries, depending on the comparison), the user's cohort drawn solid, and a tooltip with its computed position (e.g., *"De cada 1.000, esta generación está entre las más longevas comparada con las demás generaciones del país"* — computed rank, integer-only). It answers "is my generation unusual?" without a new data source.

### 7.5 Small multiples and "who improved most" rankings (after Admin-1 validation)

Piccard's per-year small maps and transition matrix translate into two research/teacher views once validated regions exist:

- **Regional small multiples:** a grid of sparkline survival curves (shared axes, sorted by current survival, selected region highlighted, coverage tier encoded with the existing stripe/hatch grammar) — regional inequality at a glance instead of one curve at a time.
- **Change ranking / transition matrix:** for the existing "same place, 30 years earlier" comparison, rank regions by improvement or show how regions moved between top and bottom survival quartiles across cohort decades — Piccard's transition-matrix idea applied to regions, using only validated pairs.

### 7.6 Relevance-style automatic highlight (cautious)

Piccard colours its boxplots by statistical relevance (separation between cluster IQRs) so users immediately see what distinguishes a group. Survivors can compute one deterministic "lo más distinto" line per comparison or cohort — e.g., the age band with the largest share of losses, or the age band contributing most to a country gap — with thresholds and pre-written localized copy. Never cluster or label people/places, and hide the line when intervals overlap or data is incomplete.

### 7.7 What not to borrow

- **Clustering regions into named types** ("gentrified", "struggling", "young urban"): opaque, ethically sensitive, and too complex for Survivors' lay audience. Piccard itself reports cognitive overload, crowded panels, and colour limits. Skip clustering/typologies; keep ≤ 5 semantic colours, progressive disclosure, and popovers.
- **Dense multi-panel dashboards** as the default: Piccard's interface is for expert analysts; Survivors' default must stay the one-question picker, with these views behind an explicit "modo docente / investigación" entry.
- **Arbitrary study regions and unmatched variables over time:** keep Survivors' fixed official geography, documented vintages, and no-harmonization-by-interpolation rule.

### 7.8 Where it fits

| Piccard-derived idea | Where in Survivors | Prerequisite |
| :--- | :--- | :--- |
| Region lineage data model + "Línea de límites" UI | Spec §3/§4 data model + `survivors-data` ingestion for Admin-1; small UI panel | Before validated Admin-1 regions (Wave 2) |
| Linked views / shared colour grammar / brushing | `survivors-web` (design system rule + selective cross-highlighting) | After cohort view + surface tab exist |
| Survival alluvial "río de la generación" | P1/P2 companion in the main cohort view | Existing survival arrays |
| Peer-cohort distribution band | Main cohort view / compare view | Existing survival arrays |
| Regional small multiples + improvement ranking | Research/teacher mode after P3 | Validated Admin-1 data |
| Deterministic "lo más distinto" insight line | Optional caption in compare + age-loss views | Thresholds + localized copy tests |

Add a lineage test scenario: Goiás/Tocantins 1950 cohort shows the Goiás 1988-to-Tocantins lineage strip without any invented Tocantins birth data, and links to the parent view. Add Piccard to `CREDITS.md` as an interface inspiration alongside the existing boundary-inconsistency citation (ideas only; no code copied).
