# Seguimos aquí / Survivors — Site & Repository Professionalism Review

**Date:** 2026-12-16
**Reviewed:**
- Live prototype: https://ruta-astuta.github.io/survivors/ (deployed from `main` @ `b552079`; repo was updated mid-review — verify latest before acting)
- Repository: https://github.com/Ruta-Astuta/survivors (`main` @ `b552079`, 2026-12-16 17:29 UTC)

**Method:** live rendering at 1920×1080 and full-page capture, DOM/accessibility/network inspection, HTTP headers and compressed payload measurements, repository clone, link scan, docs and data-provenance read-through.
**Status:** Proposal only. Nothing in the site or repository has been changed.

---

## Verdict

The substance is strong: real UN WPP 2024 numbers with SHA-256 provenance, one genuinely good human question, honest uncertainty ranges, zero third-party requests (verified: only same-origin CSS/JS/data), 44 px primary controls, paper/dark/projector themes, print-worthy disclosure copy, and an unusually complete set of open-source governance files for a day-one repo.

What stops it feeling professional is not the core idea or the design tokens — it's the *finish*:

1. **It still reads like an internal usability lab**, not a public preview: "Prototipo de prueba (Fase 0)" in the document title, a persistent test banner, 9 contextual "Opinar sobre…" buttons, a test-variant bar, and a support/donation dialog with placeholder links.
2. **Half-translated UI.** Switching to EN or PT leaves major panels, dialogs, placeholders, and the request sheet in Spanish.
3. **Several controls are theatre**: a "vote" form that asks for an email and discards everything, dead "Apadrinar / Aportar CSV" buttons that say what a future version will do, a "Reportar" button that shows an `alert()`, and region chips that lead to letter placeholders.
4. **Distribution plumbing is missing:** no meta description, no Open Graph/Twitter tags, no share image, no favicon, no canonical/hreflang/sitemap, no share action or URL state for the main result. Sharing a link currently produces a bare GitHub Pages preview.
5. **The README is a lab notebook**, not a front door: no screenshot, reproduction of a 400 MB download in the main flow, a provisional-name disclaimer and a TODO list before the first paragraph ends.

---

## Top 12 Changes (ordered by impact/effort)

| # | Change | Why | Effort |
| :--- | :--- | :--- | :--- |
| 1 | Complete EN/PT translations (dialogs, request sheet, family, widget, feedback) | Currently broken for 2 of 3 launch languages | S–M |
| 2 | Remove placeholder donation/support dialog and fake vote/CSV/report controls; replace with real links or hide | Trust and credibility | S |
| 3 | Rewrite `<head>`: title, description, OG/Twitter tags, 1200×630 image, favicon, canonical | Every shared link looks unfinished | S |
| 4 | Shareable URL state + "Compartir" for the main result (native share, WhatsApp, copy) | Sharing is the growth model; widget creator is the only share path today | M |
| 5 | Consolidate the 9 feedback buttons into one discreet control (keep `?test=1` mode) | Single biggest visual declutter | S |
| 6 | Replace 18 floating map blobs with a real simplified world outline + highlighted countries + proper legend | The map is the first visual and looks broken/unrecognizable | M |
| 7 | Restructure README (screenshot, short pitch, links; move reproduction to its own doc) | First impression of the repo | S–M |
| 8 | Fix accessibility semantics: SVG `role="img"` hides country buttons; search listbox/keyboard; tab arrow keys; live-region debounce | WCAG 2.2 AA target currently not met in these spots | S–M |
| 9 | Remove hard-coded oklch-only colors from SVG/canvas or add rgb fallbacks; self-host or drop "Atkinson Hyperlegible" | Older iOS/Android browsers reject oklch in canvas/inline SVG; font never loads | S |
| 10 | Fix performance loop: stop full `renderAll()` on every slider tick/playback frame; defer/split `data.js` | Smoothness on modest phones | M |
| 11 | Reconcile privacy claims with actual headers; move prototype to Cloudflare Pages for headers + previews | PRIVACY.md describes CSP/Referrer-Policy not sent by GitHub Pages | S |
| 12 | Repo hygiene: GitHub identity in commits, no force-push to public `main`, tag `v0.1.0-phase0`, social preview, PR CI, atomic issues | Signals a maintained project, not a scratchpad | S |

---

## 1. Credibility & Trust (P0)

### 1.1 EN/PT UI is only partially translated (verified live)
In English mode, these remain Spanish:
- Request sheet: email placeholder *"Tu correo (opcional)"*, buttons *"Votar por este país"*, *"Apadrinar su incorporación"*, *"Aportar datos censales (CSV)"*. The sheet's `<h2>` is replaced by the country name (`Perú / Peru`), so the localized heading never appears.
- "Fuentes, certeza y límites de este prototipo", close button *"Cerrar"*, and the dialog body (built in Spanish in `mockOpenDialog`).
- Family tab: intro paragraph, form placeholders (*"Ej. Mamá, Abuela"*), *"Vista previa al compartir en WhatsApp (maqueta)"*.
- Widget creator: intro, field labels (*"Tipo de widget"*, *"Lugar de nacimiento"*, *"Año de nacimiento"*), preview label.
- Feedback dialog title and form labels; notables empty-state and sample notes; `Request`/support dialog headings; hidden static HTML in `index.html` (also bad for SEO/LLM scrapers — Firecrawl's extraction mixed English and Spanish headings).

**Proposal:** move every visible string into the `I18N` dictionary (or set `data-i18n` attributes and hydrate from it), remove duplicate Spanish defaults from the HTML or generate localized HTML at build time, add a CI check that no static `id` lacks a translation key and that switching language leaves no Spanish-only nodes. Also persist language in the URL (`/es/…` or `?lang=`) so a shared link opens in the sender's language.

### 1.2 Support/donation dialog has placeholder links (verified live)
The new header/footer "Apoyar" buttons open a modal offering:
- `https://ko-fi.com/` — the Ko-fi homepage, not an account (the card admits *"enlace definitivo en configuración previa al lanzamiento"*).
- *"Patrocinador fiscal 501(c)(3) (en trámite)"* — no sponsor exists yet (README/GOVERNANCE still say `TODO — confirm`).
- `https://github.com/sponsors/Ruta-Astuta` — unverified whether the org has Sponsors enabled.

Asking for money with unfinished links in a usability prototype is the single biggest trust risk. **Proposal:** remove the Support button and dialog from the Phase 0 prototype entirely; collect interest through the GitHub issue/discussion path. Add donations only when a verified sponsor or verified GitHub Sponsors page exists, and show the deductibility note only then.

### 1.3 The country-request form is not a real form
The inline email input collects nothing, and submitting only prints *"Voto registrado localmente en el prototipo (no se envió ningún dato a internet)."* *"Apadrinar"* and *"Aportar datos censales"* only print sentences about what a future version will open. **Proposal:** delete the email field. Replace the three buttons with honest direct actions:
- "Pedir este país en GitHub" → pre-filled `country_data_submission` / feature-request issue URL (works today, zero backend).
- "Cómo aportar datos" → link to `data/curation/country_submission_schema.md`.
- Hide the sponsor card until a sponsor exists.
Write the honest version of the message (*"Aún no tenemos formulario en línea; puedes abrir un issue con este enlace"*).

### 1.4 Dead ends and placeholder states
- Year slider accepts 1926–2025 for all countries, but only 1950–2025 is computed for 9 of 10 (Colombia has a 1935–1949 backcast). Sliding into 1926–1934–1949 yields *"entre A y B… pendiente"* with no warning beforehand.
- Region chips labelled *(Fase 2)* are clickable and replace the real national answer with a placeholder headline.
- "Reportar" on notable peers calls `alert("En el sitio final, este botón abrirá…")`.
- `?variants=1` shows internal labels *"IQR período 2023 — D11"* and *"Monitor sin PII: 0 eventos"*.

**Proposal:** constrain the slider/inputs per country to computed years (or render a designed "not yet computed" state rather than a broken headline). Turn region previews into non-interactive roadmap notes ("Próximamente: Antioquia, Bogotá D.C., Valle del Cauca") until real data exists. Replace the Report `alert()` with an inline confirmation or a prefilled GitHub issue. Rename the test-only controls in plain language and hide the internal monitor/`D11` references behind a debug flag. Remove the misleading 1938 preset appearing for countries where it is not computed.

### 1.5 Brand naming is inconsistent
Three names are live at once:
- Site ES/PT: **Seguimos aquí**; site EN: **Still Here** (`brandName: "Still Here"` and `"Still Here — Phase 0 Prototype"`).
- Repository/spec: **Survivors** *(provisional name — testing "Seguimos aquí", …)*.
- Page title: *"Seguimos aquí — Prototipo de prueba (Fase 0)"*; EN title: *"Still Here — Phase 0 Prototype"*.
- PT title uses `"Seguimos aqui"` (correct Portuguese spelling), which looks like a typo next to the ES badge to a casual viewer.

**Proposal:** pick one public working name now — `Seguimos aquí` is already on the site, the README link and the proposals — and use it in every language, header, title, OG tag, README heading and repo description. Keep "Survivors" as the repository/codename with a one-line note (`working title: Seguimos aquí`), not as a competing product name. Do not translate the brand to "Still Here" unless that becomes the English name.

### 1.6 Privacy claims do not match delivered headers
`PRIVACY.md` says CSP, `Referrer-Policy: no-referrer`, `X-Content-Type-Options`, etc. are active. The live GitHub Pages response sends only `strict-transport-security` and `cache-control: max-age=600` — GitHub Pages cannot set custom headers. Nothing malicious is happening (verified: zero third-party requests, no cookies, no beacons), but the document overstates what is enforced. **Proposal:** add `<meta name="referrer" content="no-referrer">` and a CSP-compatible note now, label the Cloudflare header block as *target production configuration*, and move the prototype to Cloudflare Pages early to make the claims true (and get PR previews + immutable caching).

### 1.7 Data-provenance drift
- Banner still says *"cifras nacionales calculadas de UN WPP 2024 (1950–2026)"*, while Colombia now shows 1935–1949 values. README's reproduction section still says `1950–2026` only. `CHANGELOG.md` has one entry and does not mention the backcast, share intents, support modal or highlights plan.
- The Colombia 1935–1949 backcast anchors (`e0` 36.2, 37.5, 42.5) are hard-coded constants in `prototype/compute_sample.py` with a code comment; `prototype/SOURCES.md` records only the two WPP file checksums. Nothing in the automated flow verifies those literature anchors.
- The 1935 cohort band shows as 34–92 (mid 63) per 1,000 — honest, but visually startling; make sure the backcast legend explains why it is wide.

**Proposal:** make banner/footer text data-driven (per country/vintage) or use a neutral wording (*"datos UN WPP 2024 + retrocálculo histórico Colombia 1935–1949"*); list the backcast anchors in `SOURCES.md` with full citation/URL and mark them as literature inputs; update README, `whats_new.json` and `CHANGELOG.md` for every commit that changes user-visible behaviour.

### 1.8 Color/canvas compatibility risk
During review, a headless Chromium 145 renderer painted all map polygons **black** and omitted the bulk of the 1,000 dots: the map sets `path.style.fill = "oklch(...)"` inline and Canvas uses `ctx.fillStyle = "oklch(...)"` strings read from CSS variables; `Path2D` groups also failed there. This is likely environment-specific (modern desktop Chrome/Firefox/Safari support oklch), but the code path has no fallback: browsers before oklch in Canvas2D/SVG inline styles (iOS Safari < 16.4, older Android WebViews — a real segment of an older audience) will show black polygons and default-black/missing dots. Separately, CSS names `"Atkinson Hyperlegible"` as the body font but no `@font-face` or file exists (`document.fonts` is empty), so every OS falls back to a different system font.

**Proposal:** feature-detect (`CSS.supports("color", "oklch(0.5 0.1 198)")`) and resolve the palette to hex/rgb once for canvas and SVG, or keep CSS classes with `rgb()` fallbacks (`fill: oklch(...); fill: fallback` order). Test on real iOS Safari + Android Chrome. Either self-host a subset WOFF2 (with license note in `CREDITS.md`) and preload it, or remove the unused font name and embrace the system stack.

---

## 2. Cleaner Presentation (P1)

### 2.1 Remove lab-instrument clutter
There are **9** "Opinar sobre…" triggers (map, crowd, timeline, compare, family, notables, widget creator, widget player, general), plus the feedback dialog, the support button in the header, footer and widget, and a monitor badge in `?variants=1`. Every section ends with a question and a button; the result reads as a survey with a data visualisation attached.

**Proposal:** one discreet, persistent entry point — e.g., a small "Danos tu opinión" link in the header or a floating pill that opens the existing dialog with the current section auto-detected. Keep the per-surface triggers only under `?usability=1` for moderated sessions. This alone will make the page look like a product.

### 2.2 Tone down the "prototype" chrome without hiding honesty
Currently the page title, top banner, footer and "Fase 0" copy all repeat "prototype/test/pending validation". Honesty is essential, but it can be stated once, calmly:
- `<title>`: *"Seguimos aquí — ¿cuántos de tu generación siguen aquí?"* (and localized EN/PT titles).
- Replace the full-width banner with a compact header chip: `Vista previa · datos ONU WPP 2024` linking to "Fuentes y límites"; keep the full validation caveat inside the dialog and the footer credits.
- Rename footer copy from *"Prototipo local Fase 0…"* to *"Vista previa abierta · sin rastreadores ni solicitudes externas"* plus the sources link.

### 2.3 Map: use a real world outline
The atlas is 18 hand-written polygons (rectangles/blobs) placed on an equirectangular grid, with 2-letter labels at 11 px, a "Menor / Mayor" two-swatch legend, and blank space around it. It is neither recognisable as a world map nor obviously a stylised diagram. `PAÍS completo (UN WPP 2024)` chips wrap to two lines; labels sit under the wrong blobs at small widths.

**Proposal:** embed a real simplified world outline (Natural Earth 110m SVG/TopoJSON, public domain, < 30 KB gzip): supported countries filled with the survival choropleth, other countries pale grey with hover/focus tooltip "Solicitar país", ocean at surface-subtle, country names as tooltip/aria-label, label only the 10 supported countries or a few callouts. Replace the two-swatch legend with a 3-stepped gradient or min/mid/max labels (computed for the selected year, real numbers). Keep the quick-select chips — they are the accessible shortcut. Ensure selected state is a visible ring, not only a stroke.

### 2.4 Control layout and text wrapping
Visible wrapping/awkwardness at 1440–1920 px: *"País completo (UN WPP 2024)"*, *"Bogotá D.C. (Fase 2)"*, *"Opinar sobre los puntos"*, *"1.000 puntos"* / *"100 puntos"*, tab labels at narrow widths. The headline action row mixes five controls of different visual weight (segmented dot scale, relabel input, ghost provenance button, feedback button).

**Proposal:**
- `white-space: nowrap` on segmented buttons, chips and buttons; shorten labels ("País completo", "Antioquia").
- Group primary actions (dot scale) on the left; move the warm-dot relabel input into a small popover anchored to the legend's "Tú" item (it's a grief-sensitive secondary control, not a primary toolbar item).
- Give primary/secondary/ghost buttons consistent heights, padding and typographic weight; use one accent for primary actions only.
- Replace the "(Fase 2)" chips with a single muted "Regiones próximamente" row until data ships.

### 2.5 Result hierarchy and disclosure density
The answer headline is excellent. Below it, the first screen ends at the crowd/timeline split with a dense strip of footnotes, coverage bar, shock chips and a disclosure line. **Proposal:** order as (1) answer headline + subline, (2) crowd + timeline side by side, (3) one-line provenance summary with a "Ver fuentes, fórmula y límites" link, (4) comparisons/family/memory as tabs. Move the long disclosure paragraph into the dialog; keep the coverage stripe legend to three short items. Label legend items with counts (e.g., "Siguen aquí · 476–510", "Rango incierto · 34", "Ya partieron · 490") so the canvas is self-explanatory.

### 2.6 Naming user concepts
- "Crear widget para compartir" → **"Crear tarjeta para compartir"** (ES/PT/EN); reserve "iframe/embed" for the copy box. "Widget" reads as developer jargon to teachers and older users.
- "Memoria compartida (21+)" → consider **"Personas de tu generación"** with the 21+ explanation in the panel (test in sessions).
- "Opinar sobre…" → "Danos tu opinión".
- Hide "Monitor sin PII" and "D11" from any user-facing test bar; call it "Panel de pruebas".

### 2.7 Dark / Projector / mobile verification
Projector mode and paper/dark tokens look thoughtfully specified; canvas/oklch issues aside I could not visually verify them faithfully in the headless renderer, nor a true 390 px layout. Add a small `docs/assets/` screenshot set (desktop + mobile + projector + dark) generated from real browsers and a short visual QA checklist before circulating.

---

## 3. More Functional (P1–P2)

### 3.1 Make the result shareable (URL state + share action)
Today the state (country, year, scrub age, dot scale, theme, lang, compare mode) lives only in memory: reload resets to defaults, back/forward does nothing, and there is no "Share this result" button. Only `#f=v1` (family) and `#w=v1` (widget) encode anything, and share intents exist only in the widget creator.

**Proposal:**
- Encode the view in the URL — path routes per spec (`/es/co/1950`) or initially query params (`?p=CO&y=1950&lang=es`), with `history.replaceState` on change and sensible parsing on load.
- Add a prominent "Compartir" action next to "Fuente y certeza": native `navigator.share` where available, otherwise WhatsApp / copy-link buttons, sharing the current view URL.
- Split the URL "share link" from "copy link" feedback with a proper toast instead of the status line inside the family card.
- Note in the UI that `#f`/`#w` links carry their payload in the fragment; keep the current clear disclosure.

### 3.2 Metadata, previews, language routes, crawlers
The entire `<head>` is charset + viewport + title + stylesheet. Missing: description, canonical, `og:title/description/url/image/type/locale`, `twitter:card`, favicon (SVG/ICO/apple-touch), web manifest, theme-color, `hreflang` alternates, robots.txt, sitemap.xml, JSON-LD. Language is only JS-detected, so `/` always serves the Spanish HTML to crawlers and to WhatsApp's preview fetcher; there are no `/es`, `/pt`, `/en` routes.

**Proposal:** add a localized head block (static per language route), a composed 1200×630 share image (real computed example or a clean question card — never invented digits), favicon from the warm-dot motif, static `/es/`, `/pt/`, `/en/` pages with `hreflang` and root redirect via `Accept-Language`. Add a minimal pre-rendered answer/summary in `<noscript>`/hidden semantic HTML so link previews and search engines see the question and data provenance.

### 3.3 Rendering performance
- `renderAll()` rebuilds the atlas SVG (18 paths + labels), timeline SVG, compare canvases, lists, and every label on: every birth-year slider `input`, every age scrubber `input`, every 95 ms playback tick, and every window `resize` (undebounced). On a low-end phone this will stutter during the two main interactions.
- `data.js` is 402 KB raw / 65 KB gzip, loaded synchronously for all 10 countries even though only one is displayed.

**Proposal:** split renderers (`renderHeadline`, `renderCrowd`, `renderTimelineScrub`, `renderAll`) and only call what changed; drive playback with `requestAnimationFrame`/small interval updating the scrubber, readout and dot canvas rather than the DOM tree; debounce resize. Split country data into `data/index.js` + `data/{iso2}.js` fetched on demand (keep total initial transfer under the 150 KB budget). Defer scripts. Current ~110 KB gzip total is already within budget — note it as a strength.

### 3.4 Accessibility fixes (WCAG 2.2 AA target)
- **Critical:** `#world-atlas` has `role="img"` but contains focusable `role="button"` paths; `role="img"` makes descendants presentational, so screen readers won't expose the country buttons. Change the container to `role="group"`/`<figure>` and label each path with country **and value + selected state** (e.g., "Colombia, entre 476 y 510 de cada 1.000, seleccionado"). The accessible fallback chips already exist — good.
- Search: `role="listbox"` with `<li><button>` children and no `role="option"`, no `role="combobox"`/`aria-expanded`, no Arrow/Enter/Escape handling. Implement the ARIA combobox pattern (or use `<datalist>`), announce result counts, and show a "Sin resultados" message.
- Tabs: `role="tablist"` without roving tabindex or ArrowLeft/Right/Home/End navigation. Implement the ARIA tabs pattern or drop tab roles for plain buttons + `aria-current`.
- `#cohort-headline[aria-live="polite"]` updates on every year-slider step (screen-reader chatter). Debounce announcements or move `aria-live` to a dedicated status element updated on committed changes.
- 40 px chips and feedback buttons are below the project's own 44 px target; bump them.
- `prefers-color-scheme` is in the spec but initialisation always forces light (`state.theme = "light"`), contrary to the code comment. Implement or update the spec/comment.
- Good already: skip link, visible `:focus-visible`, a11y summary table for the crowd, native `<dialog>`, `lang` attribute updates, 44 px primary buttons, reduced-motion media query.

### 3.5 Small interaction fixes
- Replace `alert()` (Reportar) with inline state; replace status text for copy actions with a short toast that also announces via `aria-live`.
- Search: selecting an unsupported country opens the request sheet — fine; but the sheet's heading should be the localized "Aún no hemos compilado este país", not the country name.
- Ensure the year inputs have consistent bounds across landing/family/widget (currently 1926–2025 vs 1950–2025 vs 1950–2025; widget default year 1954 looks arbitrary — use the current selection).
- Show living peers' age from data vintage consistently; the sample notables fall back to out-of-window people when no ±2 match exists — the policy line says illustrative, but label the fallback clearly ("muestra internacional") inside the cards, not just in a subtitle.
- `iframe` copy code: set `title` localized and mention `loading="lazy"` optional; excerpt is otherwise good (`sandbox="allow-scripts"`).

### 3.6 Product discipline: freeze the prototype
The repo is a day old and the prototype now carries: A/B variants, backcast modeling, widget creator + player, embed mode, feedback system, monitor, 3 languages, 3 themes, share intents and a donation modal. Every addition makes the throwaway prototype harder to discard and competes with the Rust walking skeleton the docs promise next. **Proposal:** declare the prototype feature-frozen after the fixes above; move to the 3-crate walking skeleton / Cloudflare Pages; put new features (widget registry, highlights, support links) behind the plan milestones.

---

## 4. GitHub Repository Professionalism

### 4.1 README: rewrite as a front door
Current README leads with *"Survivors (provisional name — testing …)"*, then a 404 MB reproduction procedure, a contributor table, a directory tree, a TODO list and credits. No screenshot is shown for a visual project. **Proposed outline (~80–100 lines):**
```
# Seguimos aquí (working title · repo codename: survivors)
> One-sentence question.
[Hero screenshot or short GIF]  (docs/assets/…, captured from a real browser)
[Try the live preview] · [Read the spec] · [How to help] · [Español para revisores]
Status strip: Phase 0 preview · UN WPP 2024 · 10 countries · 0 trackers
## What you can see today / what is provisional
## How it works — 3 bullets (Lexis diagonal, integer ranges, offline data)
## Run it locally (5 lines)
## Help wanted (4 rows, short)
## Project docs & governance · Credits & license
```
Move the download/reproduce commands to `prototype/SOURCES.md#reproduce` (or `docs/dev/reproduce.md`), the TODO placeholders to `governance/GOVERNANCE.md` + a short "Open roles" line, and the directory tree to `CONTRIBUTING.md` or drop it (GitHub shows the files). Add a short badge row (Pages workflow status, Python 3 stdlib, License MIT/Apache, PRs welcome) — no vanity badges.

### 4.2 Repo metadata and presentation
- Upload a **social preview image** (Settings → Social preview, 1280×640) matching the site's OG card.
- Make the About description lead with the name: *"Seguimos aquí — open-source demographic cohort survival explorer (Lexis diagonal, ES/PT/EN) and open dataset."* Topics are good; consider adding `data-visualization`, `latam`, `vanilla-javascript`.
- Add a top-level `LICENSE` file explaining dual MIT OR Apache-2.0 (GitHub currently detects "Other/NOASSERTION").
- Create a `v0.1.0-phase0` pre-release tag with the changelog entry; keep `CHANGELOG.md` and `data/releases/whats_new.json` current with the latest features.
- Add `CITATION.cff` placeholder only when the dataset is ready (avoid fake DOIs).
- `docs/adr/` is referenced by governance ("Decision Record Required") but does not exist yet; create it with one ADR for the naming choice and one for "prototype vs walking skeleton".

### 4.3 Commits and history
The latest commit's author is `MacBook Pro <macbookpro@Ando-Pro.local>`, which is not tied to a GitHub account (no avatar/contribution link). Set `git config user.email` to the GitHub noreply address. `main` was force-pushed during the review (`1d9949d` → `b552079`); avoid force-pushing a public `main` — open a PR or fast-forward. Keep DCO sign-off (already present) and use focused commits; the current single snapshot commits hide the review history.

### 4.4 Issues, discussions, milestones
There are three open issues, each a large epic (Phase 0 usability, Demographer review, Wave 0b skeleton), which makes the project look like it has no starting points even though `good first issue` labels are attached. **Proposal:** create GitHub Milestones (`Phase 0 polish`, `Wave 0b skeleton`, `Wave 1 data`), keep epics as a tracked meta-issue, and split out 6–10 atomic issues matching the P0/S items here (e.g., "Add OG/meta tags + share image", "Translate dialogs and request sheet", "Remove placeholder donation modal", "Fix SVG map accessibility", "Add keyboard combobox for place search", "README restructure"). Route usability feedback to Discussions or keep the `usability_feedback` template — the template and label set are already good.

### 4.5 CI beyond deploy
Only the Pages deploy workflow exists. **Proposal:** add `.github/workflows/ci.yml` on PRs:
- run `python3 scripts/test_review_feedback.py` (and a syntax check for `compute_sample.py`);
- a small stdlib script checking required `<head>` tags, duplicate IDs, required files, and relative links in Markdown;
- optional: `node --check prototype/*.js` (CI runners have Node) and a translation-key completeness check;
- pin `actions/*` to commit SHAs and set minimal `permissions`;
- when the repo moves to Cloudflare Pages, replace GitHub Pages deploy with Cloudflare Pages + PR preview URLs; keep the prototype URL redirecting.

### 4.6 Governance and tone
The governance/community files are a real strength (CoC, Security, Privacy, Credits, DATA_ATTRIBUTION, governance docs, issue templates, DCO). Two things to reconcile:
- README's `TODO — assign before circulation` block sits in the public front door; move it to `governance/GOVERNANCE.md` and add a clean one-line *"Open roles: lead maintainer, demographer advisor, copy reviewer — see GOVERNANCE"* in README.
- The Spanish proposal's promise that responsible people are named is not yet true; either name the current maintainer/org (`Ruta-Astuta`) in GOVERNANCE or keep the placeholder clearly out of public-facing prose until filled.

---

## 5. What Is Already Working (keep)

- **Honesty of data**: real WPP 2024 computed values, explicit formula, integer ranges, projection years visually distinguished, zero invented digits.
- **Zero third-party requests** verified in network log (only `/`, CSS, JS, data, monitor from same origin); no cookies, no beacons; the same-origin privacy architecture is real.
- **Performance budget**: total initial payload ~110 KB gzip (HTML 9.3 + CSS 5.9 + JS 28.8 + data 64.8 + monitor 1.5 KB).
- **Design tokens & themes**: cohesive OKLCH archival-paper palette, Paper Light default, Dark and Projector modes; serif headline + sans UI pairing reads well.
- **Accessibility groundwork**: skip link, focus-visible styles, 44 px core controls, accessible table alternative for the canvas, native dialogs, reduced-motion rule, `lang` syncing.
- **Community & governance files** are well above the average day-one project: CoC, Security, Privacy, Credits, DATA_ATTRIBUTION, GOVERNANCE, issue templates, PR checklist, DCO, CONTRIBUTING, non-technical CSV path.
- **Family View/Widget disclosure**: clear statement that fragments are readable by link holders; sanitization uses textContent for user labels (no XSS found); widget iframe uses `sandbox="allow-scripts"`.

---

## 6. Suggested Sequence

1. **Today (S):** Remove support modal + placeholder links; strip email/vote fake form; replace Report `alert`; fix EN/PT translations in dialogs, request sheet, family, widget, feedback; restrict year slider/region chips to computed data or design the empty state.
2. **This week (S–M):** Add `<head>` metadata + OG image + favicon + `<meta name="referrer">`; consolidate feedback buttons; share result URL state + Compartir button; update banner/README/CHANGELOG for the Colombia backcast; rewrite README with hero screenshot; set git identity, tag `v0.1.0-phase0`, add CI workflow and 6 atomic issues.
3. **Next (M):** Real world outline map + proper legend; control wrapping/layout pass; migrate to Cloudflare Pages with headers and PR previews; resolve canvas/SVG oklch palette fallbacks and self-host or drop the font; implement performant renderers and split `data.js`; fix SVG role, combobox and tab accessibility; verify on real iOS Safari/Android Chrome + 390 px.
4. **Then:** Freeze the prototype, ship the 3-crate walking skeleton, and only then build new features (widget registry, historical highlights, donations via verified sponsor).
