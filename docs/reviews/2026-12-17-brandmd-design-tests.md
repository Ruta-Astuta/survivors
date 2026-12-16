# DESIGN.md standards + 5 brandmd design tests (2026-12-17)

## What was added

- **`DESIGN.md`** at repo root following the official [google-labs-code/design.md](https://github.com/google-labs-code/design.md) format (YAML token frontmatter + canonical prose sections), written from the actual tokens in `prototype/mockup.css`. It documents both selectable styles (shadcn/ui neutral-zinc light, Linear-inspired dark), the hidden projector fallback, data-viz semantics, components, motion/reduced-motion, and do's/don'ts.
- Validation: `npx -y @google/design.md lint DESIGN.md` → **0 errors, 0 warnings, 1 info**.
- A `npx -y brandmd https://ruta-astuta.github.io/survivors/ --dark` draft was also generated as a reference, but its live-site extraction redirected to `?c=US&lang=en` and mapped `surface`/primary heuristically; the committed `DESIGN.md` is hand-curated from the source tokens instead.

## Test setup

- **Source:** `https://github.com/yuvrajangadsingh/brandmd`, cloned at commit `6394917` (2026-11-18).
- **Designs tested (5 examples from `examples/`):** Stripe, Vercel, Notion, Claude, Linear.
- **Harness:** Playwright Chromium, 1280×1000, `/?lang=es&c=CO&y=1950&theme=shadcn` (or `theme=linear` for the Linear example), reduced-motion emulated, 250 ms settle. Each example's `DESIGN.md` frontmatter tokens were mapped onto the prototype's CSS variables via an injected `<style>` tag; production CSS/JS was not changed.
- **Mapping:** `background`→`--surface`, `on-background`→`--ink`, `on-surface-variant`→`--ink-muted`, `outline`→`--border`, `primary`→`--alive`/`--brand`/`--focus`/primary buttons, `secondary`→`--subject`, `rounded.lg`→`--radius`, display font family→`--display`; data-viz `--compare`/`--uncertain`/`--departed` remain derived or base. Brand fonts are not fetched (zero third-party network rule), so system fallbacks are used (Claude display → Georgia serif; others → system UI stack).
- **Guards applied during testing:**
  - Stripe/Notion/Claude `surface` is only used as raised-card background when contrast with ink is ≥ 4.5:1; otherwise falls back to `background` (triggered for Claude: `surface #5e5d59` with ink `#141413` failed contrast → cards use `#faf9f5`).
  - Muted text is darkened via `color-mix(ink 70%, background)` when the extracted `on-surface-variant` fails AA on subtle surfaces (triggered for Notion: `#0000008a` on `#ededed` was 4.41:1).
- **Checks:** one screenshot + `@axe-core/playwright` full-page scan (serious/critical focus; total violations recorded) per design; no page errors.

## Results

| Design | Palette (bg / ink / primary / secondary) | Shape & font tokens | Guards applied | Axe violations | Page errors |
| :--- | :--- | :--- | :--- | ---: | ---: |
| **Stripe** | `#ffffff` / `#000000` / `#533afd` / `#7f7dfc` | radius 6px; sohne-var → system UI | none | 0 | 0 |
| **Vercel** | `#fafafa` / `#171717` / `#171717` / `#0072f5` | radius 8px; GeistSans → system UI | none | 0 | 0 |
| **Notion** | `#ffffff` / `#000000e5` / `#0075de` / `#097fe8` | radius 12px; NotionInter → system UI | muted darkened (AA) | 0 | 0 |
| **Claude** | `#faf9f5` / `#141413` / `#141413` / `#c6613f` | radius 9.5px; anthropicSerif → Georgia | surface fallback | 0 | 0 |
| **Linear** | `#08090a` / `#f7f8f8` / `#e5e5e6` / `#f79ce0` | radius 8px; Inter → system UI | none | 0 | 0 |

Raw results: `docs/reviews/brandmd-design-tests/results.json`.

Comparison sheet (row 1: Stripe, Vercel; row 2: Notion, Claude; row 3: Linear, empty):

![brandmd 5-design comparison](brandmd-design-tests/contact-sheet.png)

## Observations

- **Stripe** — confident violet accent with crisp 6px geometry; the extracted pink `surface` (`#ffd7ef`) makes inputs/preset chips noticeably candy-colored for a grief-sensitive public-data tool, although contrast is clean. High commercial energy.
- **Vercel** — monochrome ink with restrained blue accent (`#0072f5`) and 8px geometry; closest to the existing shadcn light style, very legible and data-first, lowest visual risk.
- **Notion** — 12px radii + soft blue/sky surfaces feel friendly and editorial; required a muted-ink contrast fix from brandmd's alpha token. Good fit for classroom/family audiences.
- **Claude** — warm paper (`#faf9f5`), serif display, dark pill buttons, terracotta accent; most distinctive and humanistic, fits the memorial/archival tone of *Seguimos aquí*; required dropping the extracted dark `surface` token for light cards, and Georgia is only a fallback for Anthropic's unshipped serif. Strongest candidate if adding a third “editorial paper” style, but it changes typography personality.
- **Linear** — confirms our existing dark style is already nearly token-identical (near-black `#08090a`, hairline borders, 8px radius); the extracted primary is off-white (`#e5e5e6`) with pink accent rather than our purple title, both AA-clean.

**Recommendation:** **Claude** is the most distinctive editorial option and **Vercel** the safest light replacement. **Follow-up (2026-12-17): the user chose to adopt Claude first for testing** — implemented as `data-theme="claude"` default light style (with AA-adjusted terracotta `#a64b2a`), keeping Linear dark default and shadcn as alternate. This report documents the test itself; production implementation lives in `prototype/` and `DESIGN.md`.

## Limitations / skipped

- Only flat token overrides were tested; brandmd type-scale sizes/weights and per-component paddings/heights were not forced onto the existing responsive component CSS (headings keep the prototype's established weights/sizes except Claude's serif family).
- Screenshots cover the main landing/cohort view in ES/CO/1950 only; family, history mind map, dialogs and dark-mode cross-checks were not screenshot-tested for all 5 variants.
- Brandmd's extracted fonts (`sohne-var`, `GeistSans`, `NotionInter`, `anthropicSerif`) are not bundled and cannot be loaded under the zero-third-party-network rule.
- The one-off Playwright harness was not committed (it depended on `/tmp` token extraction); results and the comparison sheet are committed here.
