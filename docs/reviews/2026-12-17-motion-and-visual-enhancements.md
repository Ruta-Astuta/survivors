# Survivors — Motion, Style System & Visual Enhancement Exploration

**Date:** 2026-12-17
**Scope:** Explore the requested motion/animation tooling and libraries, install Motion MCP + skills for OpenCode, and apply only what fits the Phase 0 prototype's constraints (zero runtime dependencies, strict CSP `'self'`, no third-party requests, WCAG 2.2 AA, reduced-motion support, Zero Invented Numbers).
**Status:** Implemented on main working tree (prototype + E2E); proposal for later phases below.

---

## 1. Motion AI Kit (installed)

- Installed Motion's `/motion` skill and 8 sub-skills (`motion-animate`, `motion-add-component`, `motion-css-spring`, `motion-docs`, `motion-modal`, `motion-performance-audit`, `motion-transition-preview`, `motion-upgrade`) into `~/.opencode/skills/` and `~/.config/opencode/skills/`.
- Added the hosted MCP server to `~/.config/opencode/opencode.json` under `mcp.servers.motion`:
  `{ "type": "remote", "url": "https://mcp.motion.dev" }` (free server; no API key).
- Verified live: OpenCode lists the `motion` server and `search-motion-docs` + `motion://docs` resources answer queries (e.g. `spring`, `stagger`, `layout-animations`, `hover`, `scroll`).
- Free tier covers docs + best-practices skill; examples source, CSS-spring generator and Performance Doctor are Motion+ (paid) — not required here.

**Key guidance used from `skill://motion/animate`:** prefer CSS for simple hover/focus/opacity/entrances; use Motion when animations are interruptible or need physics/layout; keep UI motion 150–300 ms (up to ~500 ms for surfaces); animate transforms/opacity/clip-path/filter; use `cubic-bezier(0.23, 1, 0.32, 1)`-style ease-out curves; every animation must communicate a state change or relationship, never decoration alone; always respect `prefers-reduced-motion`.

**Decision:** do not add the `motion` JS runtime to the shipped prototype. It is a zero-dependency static file with a ~110 KB gzipped initial payload and a `script-src 'self'` CSP; adding a bundled animation runtime is unjustified for the handful of transitions needed. Patterns are implemented natively (CSS + WAAPI + rAF). Revisit `motion` (vanilla `animate`, ~small tree-shaken ESM bundle, self-hosted) only if the production Leptos shell needs interruptible layout/gesture animations (e.g., tab indicator, shared-element card transitions) and after measuring its Brotli cost.

---

## 2. Ola (smooth interpolation — evaluated, pattern adopted)

- Repo: `github.com/franciscop/ola` (MIT) — tiny library that interpolates numbers/objects/arrays over time (`Ola({ x: 0 })`, `pos.set({ x: 100 })`, read `.x` each frame).
- **Fit:** relevant for the dot-crowd and chart geometry; **not** for displayed demographic figures. Tweening the headline numbers in between computed endpoints would show transient values that the pipeline never computed, violating the project's Zero Invented Numbers rule. Readouts therefore always snap immediately to the final computed integers.
- **Adopted pattern:** `animateCrowd()` in `prototype/mockup.js` — Ola-style interpolation of the visual per-1,000 alive/uncertain counts between the previous and next computed endpoints (240 ms ease-out cubic, 190 ms for small compare canvases). New targets cancel the previous animation; any interruption resumes from the current interpolated values (the same "interruptibility" Motion also recommends). `prefers-reduced-motion` and theme/resize changes snap directly. No library vendored (~1–2 KB if later needed in the Rust/JS shell).

---

## 3. gifenc (used offline for style swatches + demo GIF)

- Repo: `github.com/mattdesl/gifenc` (MIT) — ~9 KB pure-JS GIF encoder; installed as a dev dependency under `e2e/` only, never shipped in the page.
- **Used now:**
  - `e2e/scripts/generate-style-gifs.mjs` → `prototype/style-linear.gif` (64×40, animated indigo/cyan glow on near-black card) and `prototype/style-shadcn.gif` (64×40, animated zinc card with teal accent). These are the **wordless style-picker swatches**.
  - `e2e/scripts/generate-demo-gif.mjs` → `docs/assets/demo-scrub.gif` (420×278, 22 frames, ~405 KB) — real 1,000-dot crowd for Colombia 1950 as the age scrubber moves from birth to 2026. Shown in `README.md`.
- **Later opportunity:** generate animated share cards or classroom loop GIFs in the offline static pipeline (frames rendered via `resvg`/Canvas2D → gifenc → content-addressed asset); not an in-browser runtime feature in v1 (CPU/bandwidth heavy for older devices).

---

## 4. Cult UI (Shadow Card & Analytics Chart — patterns adapted)

- Source: `cult-ui.com/docs/components/shadow-card` and `/analytics-chart`; repo `github.com/nolly-studio/cult-ui` (MIT). React/shadcn components; no React code copied — visual ideas reimplemented in plain CSS/SVG/JS.

### Shadow Card
- Original: extruded L-shaped black bevel bars, optional glow blob, pixel-gradient mesh backdrop, vertical text, composed for marketing/feature cards.
- **Adapted (style-aware `.shadow-card`):**
  - shadcn/ui style: 1 px zinc border, `rounded-lg` (10 px), subtle depth shadow.
  - Linear style: 1 px hairline border, 8 px radius, soft indigo-tinted ambient glow shadow.
  - Pixel-gradient mesh adapted as a very subtle CSS gradient grid on the WhatsApp share-preview card and the interactive-card preview panel (`.wa-card.shadow-card`, `.wc-preview-card.shadow-card`).
  - Applied via `.shadow-card` class on those cards (E2E-covered).

### Analytics Chart
- Original: Vercel-style SVG line chart with gradient stroke, gradient-filled dots, pinned/hover tooltip cards with blur/fade transitions and `cubic-bezier(0.23, 1, 0.32, 1)` easing.
- **Adapted on the timeline (`renderTimeline` + `#timeline-tooltip`):**
  - SVG `linearGradient` stroke along the observed survival curve (teal → compare blue), plus a soft vertical fade area underneath.
  - One-time line-draw animation (WAAPI `strokeDashoffset`, 520 ms) only when the selected cohort changes; scrubbing and reduced-motion do not re-trigger it.
  - Pointer/hover tooltip card showing computed `year (age): entre low y high de cada 1.000` for the nearest age point, with a projection tag (`Proyección ONU · WPP 2024`) in projection years; no invented or interpolated numbers. Hidden on pointer leave/cancel.
  - Accessibility: tooltip is `aria-hidden`; all values remain available via the scrubber readout and accessible table; no interaction depends on hover.

---

## 5. Anime.js (evaluated, patterns adopted natively)

- Repo: `github.com/juliangarnier/anime` (v5; free, MIT) — fast animation engine for CSS/SVG/Canvas/WebGL, timelines, stagger, springs, SVG line drawing.
- **Fit:** attractive for staggered reveals, SVG curve drawing and future Lexis-surface morphs; but adds another runtime dependency/bundle to a zero-dependency prototype and the planned Leptos/WASM shell.
- **Adopted patterns natively instead:** SVG line drawing (WAAPI stroke-dashoffset), entrance rise/fade (CSS `@keyframes surv-rise-in`, 360–420 ms, staggered by section delay), gentle tooltip pop, smooth canvas interpolation.
- **Later:** consider anime.js (self-hosted, measured) or Motion for the production "Superficie de generaciones" explainer/Build-Up animations (axis draw, cohort diagonal sweep, age-band bar growth) if a JS animation layer is approved; keep reduced-motion snap.

---

## 6. Two visual styles + wordless GIF picker (latest request)

Exactly two selectable styles replace the previous light/dark/projector text buttons:

| Style | Tokens | Feel |
| :--- | :--- | :--- |
| **shadcn/ui** (default in light OS) | Neutral zinc palette (`#fafafa` bg, `#ffffff` raised, `#e4e4e7` borders, `#09090b` ink, `#52525b` muted), `--radius: 0.625rem` rounded-lg cards, system sans headings, subtle borders | Clean, neutral, accessible |
| **Linear-inspired** (default in dark OS) | Near-black `#08090a` bg, `#101114`/`#131418` surfaces, hairline `#1f2127` borders, `#f7f8f8` ink, `#8a8f98` muted, teal `#4fd1c5` alive + indigo `#8b9cff` compare/glow, `--radius: 0.5rem`, ambient radial body glow, sticky glass header, soft glow on panels | Sleek dark SaaS |

- **Style picker:** two 44 px buttons in the header containing only the animated 64×40 GIF swatches (`style-linear.gif`, `style-shadcn.gif`) — no visible words. Accessible `aria-label` + `title` are localized (ES/PT/EN) and `aria-pressed` reflects the active style.
- **Theme state:** `data-theme="shadcn" | "linear"`; `prefers-color-scheme: dark` chooses Linear when no `theme` URL param is present. Legacy `?theme=dark|light` values map to Linear/shadcn. `theme=projector` remains accepted as a hidden high-contrast accessibility fallback but is not part of the two-style picker.
- **Other cleanup:** removed all `oklch()`/duplicate declarations from tokens, replaced remaining oklch uses with hex/rgba; removed old "Papel/Oscuro/Proyector" text buttons and their i18n text bindings; `<meta name="theme-color">` updates per style.
- CSS entrance animation uses opacity; the axe-core E2E spec runs with `reducedMotion: 'reduce'` and checks the settled UI (otherwise scanning mid-fade reports false contrast hits).

---

## 7. Test policy update (requested: minimize unit tests, emphasize E2E)

- **New rule going forward:** write unit tests only for P0 invariants (math correctness, fail-closed gates, security/PII) and prefer Playwright E2E tests for user-visible behavior, accessibility and regressions. Do not add unit tests for routine UI branches or glue code.
- **This pass created zero new unit tests**; all new verification is in `e2e/tests/prototype.spec.ts` + accessibility spec: style picker switching (no words, GIFs load), both style token checks, canvas paint, hover tooltip values + projection tag, reduced motion, shadow-card per style, honest request sheet, share bar, keyboard tabs, feedback visibility, i18n, etc. (16 Playwright tests total, axe ES/EN/PT, zero-console-error fixture).
- Existing Rust unit tests from Task 0/1/Task S remain as P0 guards; future tasks should not grow that suite unless a P0 invariant is at stake.
- Plan note added under Global Constraints/Test strategy.

---

## 8. Files touched (this pass)

- `prototype/index.html`, `prototype/mockup.css`, `prototype/mockup.js` — style tokens, two-style GIF picker, Shadow Card/tooltip/line/area/entrance motion, animated canvas interpolation; finished preview-polish integration (share URL state, honest request links, i18n, accessibility fixes).
- `prototype/favicon.svg`, `prototype/og-card.png`, `prototype/style-linear.gif`, `prototype/style-shadcn.gif`; `docs/assets/demo-scrub.gif`.
- `e2e/` — Playwright config, `tests/prototype.spec.ts`, `tests/accessibility.spec.ts`, `tests/fixtures.ts`, `README.md`, `package.json`, `package-lock.json`, `scripts/generate-og-card.mjs`, `generate-style-gifs.mjs`, `generate-demo-gif.mjs`.
- `.github/workflows/e2e.yml`, `.gitignore`, `README.md`, `docs/dev/LOCAL_AGENT_WORKFLOW.md`, `docs/plans/2026-12-16-survivors-implementation-plan.md` (test policy note).
- Host setup (not in repo): Motion MCP in `~/.config/opencode/opencode.json`, Motion skills under `~/.opencode/skills` + `~/.config/opencode/skills`, rustscrapling daemon LaunchAgent + compact skill, Node 26 + Playwright Chromium 160 installed.

---

## 9. Prototype priority pass (2026-12-17): mind map, family death year, usage hooks

User asked to prioritise prototype improvements so usage data can be gathered, and suggested Lyra UI `lr-mind-map` plus React Testing Library if React components are chosen.

- **Lyra UI `<lr-mind-map>` evaluated** (`lyra-ui.com/components/lr-mind-map`, MIT, Lit custom element): radial expandable topic tree, zero-dependency SVG closed-form radial layout, keyboard tree navigator + sr-only parallel tree, events `lr-topic-toggle` / `lr-topic-select`. Standalone gzip is **65.6 KiB** plus `lr-virtual-list` dependency — too heavy for the zero-dependency prototype (~110 KB total budget) and not justified for ~7–15 nodes. **Pattern reimplemented natively in ~200 lines** (`renderHistory` + `.mindmap*` CSS): root → category buttons → event leaf buttons with curved SVG connectors, collapse/expand, event detail panel with computed relative-age line and source links, mobile vertical fallback with no clipped nodes, and a parallel accessible `<ul>` list. Prototype data is a clearly labelled **pilot editorial sample** (5 sourced Colombia events + 2 global health events; pending human approval under `governance/EVENTS_EDITORIAL_POLICY.md`). Production may revisit `lr-mind-map` (web component works with Leptos/vanilla via custom element) if the dataset grows and the extra 65 KiB is approved in the budget.
- **React Testing Library:** not adopted because the project is not choosing React components — prototype is zero-dependency vanilla JS and production is Rust/Leptos WASM. If a React shell is ever chosen, pair RTL with Vitest Browser Mode for component logic and keep Playwright E2E as the primary user-flow suite; recorded for future ADR.
- **Family tab death year:** optional `#fam-death-year` field (`Fallecimiento (opcional)`), validated `birth ≤ death ≤ reference_year`; stored as a 4th optional field in `#f=v1` (backward-compatible 3-field parsing), rendered in chips, WhatsApp mock and the family SVG (solid curve until death year, faded cohort extension afterwards, end marker, `†year` label). Included in privacy disclosure.
- **Usage-data hooks:** `config.js` (default `provider:"none"`, zero calls) lets maintainers enable GoatCounter/Plausible counting without editing JS; local monitor allowlist expanded with `family_member_added`, `family_member_added_with_death_year`, `family_link_copied`, `history_category_toggled:*`, `history_event_opened:*`, `tab_opened:history`; all counts flow into the zero-PII feedback JSON and `?usability=1` badge.
- **E2E:** 19 Playwright tests pass (new tests cover family death-year validation/hash round-trip/marker/usage counts; mind-map expansion/collapse/drilldown/source/usage; non-CO global fallback; axe/responsive checks unchanged). No new unit tests added.


## 10. Family-view 1899+ Colombia pilot estimates and sober brand mark

- **Colombia family-view floor 1899:** the family form/country selector now uses a `family_min_year` floor (`CO: 1899`, others remain `country_min_year`, e.g. 1950). Birth years `1899–1934` are literature-based pilot estimates: the approved Brass-logit backcast is extended with approximate life-expectancy anchors (`1899 ≈ 29`, `1910 ≈ 31`, `1920 ≈ 32`, `1930 ≈ 34`, joined to the approved `1935 = 36.2`) grounded in Flórez (2000), Flórez y Romero (2010) and Ocampo y Romero (2024, *CEPAL Review* 143; e0 ≈ 30 in 1905, infant mortality ≈ 187/1,000). Existing 1935+ cohort curves are byte-identical; `prototype/SOURCES.md` and `data/curation/pre1950_sources.md` record sources, the alternative higher literature series (~40 years), and pending demographer review.
- **Dashed pre-1950 segment:** family SVG x-axis now spans 1899–2026 (ticks 1900, 1925, 1950, 1975, 2000, 2026). Cohorts born before 1950 draw a dashed (`stroke-dasharray: 5 4`) curve from birth to 1950 (covers literature estimates and the modeled 1935–1949 backcast), then a solid curve from 1950 onward (official UN WPP 2024). A localized note under the graph explains the boundary. Death-year paths/markers follow the same dashed/solid split; `#f=v1` accepts 1899+ Colombian years (backward compatible), while non-CO countries keep their floor.
- **Purple title + sober GIF logo:** `--brand` tokens add WCAG-AA purple title color (`#6d28d9` shadcn light, `#b197fc` Linear dark, `#5b21b6` projector). Added a 64×64 animated `<picture>` logo (`brand-logo.gif`, 28 KB, 24 frames/8 fps: violet rounded tile with a 4×4 cohort dot grid, two hollow departed dots and one teal accent) with inert grid animation; `prefers-reduced-motion` swaps to `brand-logo-static.png`. Axe scans and reduced-motion test updated.
