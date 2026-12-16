# Survivors: Fresh-Eyes Review and Recommendations

**Date:** 2026-12-16  
**Reviewed:** `docs/specs/2026-12-15-survivors-design.md` (spec) and `docs/reviews/2026-12-15-propuesta-revisora-es.md` (Spanish proposal v1)  
**Companion:** `docs/reviews/2026-12-16-propuesta-es.md`, the rewritten Spanish proposal. Items marked ✱ are already reflected in it.

---

## Verdict

The question is the asset. *"Of everyone born where and when I was, how many of us are still here?"* is personal and universal. Computing it along the cohort diagonal, rather than from period life expectancy, makes the answer more correct than what most people have seen. The subnational, Latin American, Spanish- and Portuguese-language angle fills a real gap.

**Keep:** the Lexis-diagonal method, URL-first state, static-first hosting with no accounts, per-country data packs, the `verify-pack` contributor gate, the disclosure that this is survival and not residence, reduced-motion support, and starting under a fiscal sponsor.

The spec puts most of its precision into milliseconds and kilobytes. Three things decide the project's impact, and the spec says too little about them:

1. **Credibility.** Do the numbers survive the first demographer who looks? Today the spec's own headline example would not.
2. **Meaning.** Do people leave with a story (progress, inequality, family) rather than a percentage?
3. **Reach.** Does the product carry itself to people through share previews, classrooms, newsrooms and an open dataset?

**In one line:** make honesty visible, make comparison the core interaction and build distribution into the product. Pay for all of it by cutting the cohort pins, the worker and the wire-format work.

---

## 1. Fix before anyone skeptical sees it (P0)

**1.1 The headline example is off by roughly an order of magnitude.** ✱ Spec §2.1 says *"~612,000 of 727,000 born in Antioquia (1985)."* In the years covered by DANE's 1973–84 vital-statistics bulletin, Antioquia *registered* roughly 48,000–57,000 births a year, against roughly 330,000–400,000 nationally. Registration was incomplete then, but Antioquia holds only about 13–14% of Colombia's population: 727,000 is close to the whole country's annual births. The "84.2%" is also false precision for a modeled region. **Rule:** a number appears in a doc, deck or mockup only if the pipeline produced it, or it is labeled as illustrative. The Spanish rewrite uses no example numbers at all and says so, which turns this into a trust signal.

**1.2 Lead with proportions. Show absolute counts only where birth data is solid.** ✱ In much of Latin America, births by state or department before about 1980 are under-registered, and late registration was common. That makes `B_c` the weakest input in `N_alive = B_c · S`. Make "of every 1,000 born" the product's language: the 1,000-dot crowd already uses that unit. Show "≈ N people" only for cells with good birth data, and give it as a range.

**1.3 Each cohort-year cell needs its own confidence level, not each country.** ✱ "Tier 1" countries lack regional life tables for these cohorts' early decades too. USMDB's state series starts in 1941 (1959 for Alaska and Hawaii), JMD's prefectural tables in the mid-1970s, and most European regional series start decades after 1926. A 1930 cohort in Kyoto, or a 1935 cohort in Andalusia, spends its childhood on national data scaled to the region. Record a source for every cell: *direct regional*, *national data scaled to the region*, or *modeled*. Draw it as a **coverage stripe under the timeline**. The project's biggest weakness then becomes its most trust-building feature. Also disclose two things:

- The last few calendar years are UN *projections*: WPP 2024's estimates end in 2023.
- "Alive anywhere" applies home-country mortality rates to emigrants.

**1.4 Use the right historical sources for Latin America before 1950.** ✱ Anchor the Brass backcasts on **LAMBdA** (Latin American Mortality Database, UW–Madison). It holds adjusted life tables for 19 countries from the mid-19th century, plus annual single-age tables from 1950, and registration is free. It is no longer updated for lack of funding, so treat it as a fixed anchor and check its redistribution terms. For regional anchor points, use the **Human Life-Table Database** (HMD project: about 15,000 period life tables for 142 countries, some of them subnational). Prefer official APIs and bulk files to scraping single-page apps, for example IBGE's SIDRA API or CONAPO's open-data CSVs. Keep `rscr` for portals that offer nothing else.

**1.5 Validate against an independent source, and publish the results.** ✱ Census samples that record *place of birth × year of birth* let you count one regional birth cohort across successive censuses. IPUMS International has them; Colombia's 1985 census sample, for instance, records department of birth. The ratio between censuses approximates survival × (1 − emigration): an independent check on the scaled regional curves (Tier 2) that a demographer will respect. Set the targets before looking at results:

- The national curves for the six HMD countries come within 0.5 percentage points of HMD's own cohort tables.
- Regional residuals are published, not hidden.

IPUMS terms allow publishing aggregates with a citation but not redistributing the microdata. Confirm this before use.

**1.6 Notable peers: one bad screenshot can end the project.** ✱ Occupation-class filters will not reliably catch Pablo Escobar: born in Rionegro, Antioquia, in 1949, died in 1993 at age 44. He would surface for Antioquia cohorts from 1947–51 once the timeline passes 44. Five changes:

- **Human-approved pool.** Everything shown by default comes from a pool that people have approved. The top ~6 per country and birth year is about 6,000 entries across 10 countries, which is feasible with LLM pre-screening and human sign-off.
- **No cause of death.** Never display cause or manner of death.
- **Balance.** Balance the selection by gender and field: about four in five Wikipedia biographies are about men.
- **Reporting.** Add a one-tap "report" button.
- **The living too.** Show the notable peers who are still alive ("still here with you"). A project called *Survivors* that only shows the dead contradicts its own name and darkens the mood.

**1.7 Cut the cohort pins.** ✱ The forecast is 5,000–25,000 visitors in six months, about 30–140 a day. Spread over 20 five-year cohorts × ~285 regions, a daily floor of k ≥ 3 leaves almost every bucket empty. The feature can then do one of three things, all bad:

- show nothing;
- lower k (the spec already allows k = 1 "during seeded beta", which is not anonymity);
- show "curated sample pins": invented social proof that a skeptic will find, and that contradicts the honesty pitch.

The pins are also the only reason the project needs a stateful backend. If a sense of company matters, publish a coarse monthly "what people explored" page instead.

**1.8 Correct the nonprofit claims.** ✱ Open Collective Foundation, the 501(c)(3) host the spec names, ended its fiscal sponsorship at the end of 2024. Open Source Collective is a 501(c)(6), so gifts through it are not tax-deductible. Deductibility through a US host also means nothing to Mexican, Colombian or Spanish donors, yet the Spanish v1 promises *"donaciones deducibles de impuestos."* Choose a current 501(c)(3) sponsor and confirm you are eligible: Code for Science & Society or Hack Club's HCB are candidates. Then state deductibility country by country.

**1.9 Decide a policy for disputed boundaries.** Argentina is on the country list, and an atlas that labels the Falklands/Malvinas the default Natural Earth way will be noticed there. Natural Earth publishes point-of-view variants (v5 and later). Use the worldview that matches the visitor's locale, or a neutral rendering (dashed outline, no label), and publish the policy.

---

## 2. Where the impact is (P1)

**2.1 Make comparison the core interaction.** ✱ Offer three comparisons, each one gesture away.

- **Same year, another place.** This is where the subnational data is new. Show two dot crowds side by side and highlight the gap as dots. Journalists, teachers and policymakers share gaps, not levels. Use difference language ("X more of every 1,000"), never counterfactuals ("would have survived"). Feature a gap only when its uncertainty ranges do not overlap.
- **Same place, another time.** How many of 1,000 reached age 5, compared with the cohort born 30 years earlier. In Latin America, infant mortality fell from about 127 per 1,000 in 1950–55 to about 22 in 2005–10 (UN WPP 2010 figures from a secondary source; recompute from WPP 2024 before publishing). This is the best answer to "isn't this morbid?": the story of vaccines, clean water and antibiotics. It is also the core of the educational value.
- **Another country.** Keep the existing Japan/Sweden ghost curve as the benchmark.

**2.2 Family view: the "mirror effect" turned into a feature.** ✱ The Spanish v1 correctly predicts that people will look up their mother, their sister and their best friend. Design for that. Let a visitor place up to about six people (label, year, place) on one timeline: *Abuela 1938 Boyacá · Mamá 1962 Bogotá · Yo 1990 Bogotá*. Keep the whole view in the URL fragment (`#…`), which browsers never send to servers. That means no backend, no personal data on our side, and a link that is shareable on WhatsApp by design. It is the most personal, most shareable and most privacy-respecting feature open to this product. Let visitors relabel the warm "you" dot ("Tú" → "Mamá"), because some will be exploring the birth year of someone who has died.

**2.3 Make uncertainty visible.** ✱ Draw cells whose status is uncertain as half-tone dots. For example: 902 solid, 24 half-tone, the rest dimmed, with copy saying *"entre 902 y 926 de cada 1.000"*. Use no decimals anywhere.

Evidence: icon arrays improve risk comprehension for people with both low and high numeracy, older adults included (Galesic, Garcia-Retamero & Gigerenzer, *Health Psychology*, 2009). But in the same study, **arrays of 1,000 icons made risks feel more serious than arrays of 100**. Test 100 against 1,000 dots in the usability sessions. A 100-dot default with "show all 1,000" may read more calmly on phones.

**2.4 Share cards that show the answer (WhatsApp first).** ✱ The growth case rests on WhatsApp, but the spec has no plan for link previews. A static client-rendered app returns the same `index.html` for every URL, so every shared link gets the same generic preview, and query strings make that worse.

- Use path routes for shareable views: `/co/antioquia/1985`.
- Pre-render a small HTML page per route, with `og:title` and a 1200×630 `og:image` that states the answer.
- Add a 9:16 image for WhatsApp Status and Stories.
- About 295 places × 101 birth years makes roughly 30,000 cards. Pre-render them at build time, or render them at the edge with caching (for example `resvg` in a Worker).
- The pre-rendered page also shows the answer before the WASM loads, so every shared link paints quickly.

Design the receiver's flow (*"Ana compartió Antioquia 1985: ¿y tú?"*) as carefully as the landing page. The second visitor is what makes the project grow.

**2.5 A classroom kit, the channel that lasts.** ✱ Teachers reuse a tool every term. Ship these with v1:

- a projector mode (large type, no hover, high contrast);
- three printable lesson plans in Spanish and Portuguese, mapped to national curricula: the demographic transition, regional inequality and reading uncertainty;
- stable deep links for each lesson.

Pilot with five teachers in two countries before launch.

**2.6 An open, citable dataset, so the impact outlives the app.** ✱ Publish cohort survival by country × region × birth year × sex × age. Include ranges and the source of every cell. Release it as versioned CSV/Parquet with a Zenodo DOI and a short methods note (SocArXiv or OSF). Clean regional cohort-survival tables for Latin America are hard to find. The dataset makes the project useful to researchers and newsrooms who never open the app, and gives skeptics something to audit.

**2.7 Portuguese at launch.** ✱ Brazil is on the country list and is the largest audience in the region. Launch in Spanish, Portuguese and English; add French, Swedish and Japanese later.

**2.8 Let the data choose the timeline annotations.** Flag the years where a cohort's mortality rises well above its trend. Then label each with a sourced cause: wars, epidemics, the homicide wave visible in Colombian men's curves around 1990, COVID-19. **Editorial rule:** health and demographic events only, each with a citation, reviewed country by country. This keeps politics out and teaches the right habit: *the curve bends here; why?*

**2.9 Let non-programmers add countries.** Today the contributor contract requires a Rust adapter, but demographers work in R, Stata and spreadsheets. Accept a CSV in a documented schema plus a note on sources, and let `verify-pack` do the rest. This widens the contributor pool more than any amount of documentation.

**Later (P2):**

- **Look ahead.** An opt-in view built from WPP projections ("of the 912 still here, about N will reach 80"). It helps with planning, but test the tone first.
- **Newsroom embeds.** Widgets that news sites can embed.
- **Offline use.** An offline-capable PWA for schools with poor connectivity.

---

## 3. Cut or simplify (this pays for §2)

| Cut or defer | Why | Instead |
| :--- | :--- | :--- |
| Cohort pins and their endpoint ✱ | Empty at the expected traffic; a privacy risk; invites made-up data | Optional coarse monthly "what people explored" page |
| `OffscreenCanvas` worker | 1,000 dots is trivial for Canvas2D on any phone from the last decade. The worker *creates* failure mode #4 (Safari) | Main-thread Canvas2D. Keep `CrowdFrame` pure so a worker can return if profiling ever calls for it |
| RFC 9842 dictionaries, `wasm-split`, nightly hardening, `slimwasm` audits | Optimizing wire bytes before there is a single user | One CI gate on compressed size |
| Hover focus lens (1.38×) and 80 ms hover prefetch | Most of the audience is on touch screens, which have no hover, and motion can disorient older users | Tap to select. Prefetch on `pointerdown`, and fetch the browser-language country's pack when the page is idle |
| Editorial Dark as the default ✱ | Dark text on a light background is read more accurately by younger *and* older adults (Piepenbrock et al., *Ergonomics*, 2013) | Follow `prefers-color-scheme`, defaulting to Paper Light |
| "Zero dropdown forms" plus a hidden `/` palette ✱ | Many older users cannot find a department on a map, and `/` does not exist on phones | A visible "type your birthplace" field beside the map, with the country preselected from the browser language |
| Notable peers matched per region at launch | Sparse and error-prone for small regions | A human-reviewed pool per country, with a regional badge when the birthplace matches |

---

## 4. Ethics and tone (P1)

- **Name.** Test it before any branding work. In Spain, *Supervivientes* is a long-running reality show, and *Survivor México* has run on Mexican TV. In Colombia, *sobrevivientes* is the word used for victims of the armed conflict and of violence. Try *Seguimos aquí*, *Los de mi año* and *Mi generación* with the target audience. The Spanish rewrite asks readers about the name.
- **Grief.** Some visitors will enter the birth year of a child or partner who has died. Make the "you" dot relabelable, write copy that doesn't assume the visitor is the subject, and add a quiet note about grief on the About page. Have the copy reviewed by someone who works with older adults or with grief.
- **The 21+ rule** for notable peers is right. Explain why in one line of the interface.

---

## 5. Measuring impact without tracking (P1)

"No tracking" and "no evidence of impact" are different promises. Cookieless aggregate analytics (edge logs or a self-hosted counter) keep the first and fix the second. Publish the numbers every month. Beyond visit counts, measure:

- answers to two optional, anonymous end-of-visit questions: "did you learn something new?" and "did you talk about it with someone?";
- lesson-plan downloads and the teacher pilot's outcomes;
- dataset downloads and citations.

Decide in advance what counts as success *and what would make you stop*. The Spanish rewrite now states both.

---

## 6. The six months, re-sequenced

- **Months 1–2:**
  - national curves for all 10 countries;
  - regional curves only where the per-cell sources clear a set bar (expect at least 4 countries);
  - validation report v0;
  - usability tests with 8–10 people (half of them 60+) and 5 teachers.
- **Months 3–4:**
  - launch in Spanish, Portuguese and English;
  - comparisons and the family view;
  - share cards and the classroom kit;
  - dataset v1 with a DOI;
  - fiscal sponsor live.
- **Months 5–6:**
  - remaining regions as they pass validation;
  - 2–3 new countries chosen by public vote;
  - external review published;
  - a public "what worked, what didn't" note.

---

## 7. Spec errata

- §2.1: "727,000 born in Antioquia". See 1.1.
- §5: the k-anonymity floor "configurable to 1". Remove it; k = 1 is not anonymity.
- §5: "zero tracking" alongside token-bucket rate limiting. State precisely that IP addresses are held in memory for rate limiting and never stored.
- §6: Open Collective Foundation no longer hosts projects (1.8).
- §8 #4 (Safari and the worker) disappears once the worker is cut.
- Remove internal shorthand from anything shown outside the project: `expo/exact`, "ToughCall insight", `libcosmic`, `gpui-kit`, `zed`, `re_time_ruler`.
- Spanish v1: "1 punto ≈ 840 bebés nacidos en 1948" names no place. Use a computed number for a named place, or remove it.

---

## 8. What the Spanish rewrite now assumes

Everything marked ✱. If you reject an item, revert it in these places:

| If you reject… | Revert it in |
| :--- | :--- |
| Removing the cohort pins | §2 (removed) |
| Living notable peers | §2, step 5 |
| Comparisons and the family view | §2, step 4 |
| The "no example numbers" note | §2, step 2 |
| Portuguese at launch | the summary and §6 |
| The staged regional rollout | §6 |
| The goals table and stop criteria | §3 |
| The tax-deductibility wording | §4 |

The rewrite also:

- replaces the *"yo, como Inteligencia Artificial"* section with a human-accountable answer among the objections;
- switches to *usted* and impersonal phrasing for a skeptical readership;
- promises that the people responsible will be named on the site.

**Before you circulate it, add the named lead and any advisors.** An anonymous proposal is the first thing a skeptic will notice. A skeptic will also ask about build cost and time commitment, which neither version states.

---

## Sources checked for this review

- DANE vital statistics 1973–84 (registered births, national and Antioquia): <https://biblioteca.dane.gov.co/media/libros/LD_8757_1973_1984_EJ_3.PDF>
- Colombia 1985 census sample, department-of-birth variable: <https://microdata.worldbank.org/catalog/488/variable/CO1985A_BORNDEPT>
- USMDB coverage (state series from 1941): <https://cu-anschutz-dos-corp.github.io/researchDatabases/united-states-mortality-database-usmdb.html>
- Japanese Mortality Database: <https://www.ipss.go.jp/p-toukei/JMD/index-en.asp>
- LAMBdA: <https://www.ssc.wisc.edu/cdha/latinmortality2/>
- Human Life-Table Database: <https://lifetable.de/>
- HMD user agreement (CC BY 4.0): <https://mortality.org/Data/UserAgreement>
- Open Collective Foundation wind-down: <https://en.wikipedia.org/wiki/Open_Collective>, <https://blog.opencollective.com/fiscal-host-transition/>
- Galesic, Garcia-Retamero & Gigerenzer (2009): <https://pure.mpg.de/pubman/item/item_2099767_5/component/file_2562291/MG_Using_2009.pdf>
- Piepenbrock et al. (2013), positive polarity: <https://informahealthcare.com/doi/abs/10.1080/00140139.2013.790485>
- Latin American infant mortality, 1950–55 and 2005–10 (UN WPP 2010, secondary): <https://gsociology.icaap.org/report/demsumIMR.html>
- Natural Earth disputed-boundaries policy and point-of-view variants: <https://www.naturalearthdata.com/about/disputed-boundaries-policy/>
- Wikipedia gender gap (Women in Red): <https://en.wikipedia.org/wiki/Women_in_Red>
- FlowingData's similar US-only tools: <https://flowingdata.com/2015/09/23/years-you-have-left-to-live-probably/>, <https://flowingdata.com/projects/2025/when-die/>
