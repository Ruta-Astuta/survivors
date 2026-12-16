---
version: alpha
name: "Seguimos aquí — Survivors"
description: "Sober dual-theme demographic data explorer: Claude-inspired warm editorial paper default, Linear-inspired dark, shadcn/ui zinc alternate, and a high-contrast projector fallback"
colors:
  background: "#faf9f5"
  on-background: "#141413"
  surface: "#faf9f5"
  surface-subtle: "#e8e7e3"
  on-surface-variant: "#646462"
  outline: "#d1cfc5"
  outline-strong: "#bab9b6"
  primary: "#141413"
  on-primary: "#ffffff"
  secondary: "#a64b2a"
  on-secondary: "#ffffff"
  alive: "#141413"
  alive-soft: "#d5d4d1"
  uncertain: "#7b7b79"
  departed: "#d1d0cc"
  subject: "#a64b2a"
  compare: "#3b5ba5"
  focus: "#141413"
typography:
  display:
    fontFamily: Georgia, "Times New Roman", serif
    fontSize: 39px
    fontWeight: 700
    lineHeight: 1.18
  headline-lg:
    fontFamily: Georgia, "Times New Roman", serif
    fontSize: 31px
    fontWeight: 700
    lineHeight: 1.25
  headline-md:
    fontFamily: Georgia, "Times New Roman", serif
    fontSize: 19px
    fontWeight: 700
    lineHeight: 1.3
  body-md:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.56
  body-sm:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  label-sm:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 8px
  lg: 9.5px
  xl: 12px
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.lg}"
    padding: 8px
    height: 44px
  button-secondary:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.on-background}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.lg}"
    padding: 8px
    height: 44px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.lg}"
    padding: 16px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-background}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 8px
    height: 40px
  badge:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.on-surface-variant}"
    rounded: "{rounded.full}"
    typography: "{typography.label-sm}"
    padding: 4px
  dot-alive:
    backgroundColor: "{colors.alive}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 10px
  chip-alive:
    backgroundColor: "{colors.alive-soft}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.full}"
    padding: 4px
  dot-uncertain:
    backgroundColor: "{colors.uncertain}"
    rounded: "{rounded.full}"
    size: 10px
  dot-departed:
    backgroundColor: "{colors.departed}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.full}"
    size: 10px
  subject-mark:
    backgroundColor: "{colors.subject}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 10px
  compare-series:
    backgroundColor: "{colors.compare}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 10px
  focus-ring:
    backgroundColor: "{colors.focus}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    size: 2px
  divider-strong:
    backgroundColor: "{colors.outline-strong}"
    textColor: "{colors.on-background}"
    size: 1px
---

# Design System: Seguimos aquí — Survivors

> Hand-curated, lint-clean DESIGN.md following the [google-labs-code/design.md](https://github.com/google-labs-code/design.md) spec and the [brandmd](https://github.com/yuvrajangadsingh/brandmd) workflow. Source of truth for implementation tokens: `prototype/mockup.css` (`@layer tokens` and `@layer components`).

## Overview

**Visual character:** Sober, editorial public-data tool. After testing five brandmd examples (`docs/reviews/2026-12-17-brandmd-design-tests.md`), **Claude-inspired warm editorial paper is adopted first as the default light style for testing**. The product ships three selectable styles chosen wordlessly by animated GIF swatches, plus a hidden projector fallback:

1. **Claude-inspired — warm editorial paper** (`data-theme="claude"`, default for light OS): `#faf9f5` cream page, `#141413` ink, serif display headings (Georgia fallback), `9.5px` radius, dark primary buttons, terracotta accent adjusted to `#a64b2a` for WCAG AA on cream.
2. **Linear-inspired — dark SaaS** (`data-theme="linear"`, default for dark OS): `#08090a` page, `#131418` raised surfaces, hairline `1px` borders, ambient indigo/teal glow, `8px` radius.
3. **shadcn/ui — neutral zinc light** (`data-theme="shadcn"`, alternate light): `#fafafa` page, white raised surfaces, `#09090b` ink, subtle borders, `10px` card radius.
4. **Projector** (`?theme=projector`, hidden fallback): white, high-contrast, `20px` root type for classrooms.

**Density:** compact-but-comfortable data UI; labels 12–14px, body 16px, headline 31–39px. Numeric readouts use `font-variant-numeric: tabular-nums`.

**Motion:** Restrained CSS/WAAPI only — entrance rise, canvas interpolation, SVG draw-in, hover/focus feedback. No runtime animation libraries, no third-party requests. `prefers-reduced-motion` swaps animated GIF swatches and the cohort logo for static PNGs and disables motion.

**Accessibility:** WCAG 2.2 AA target. Every color pairing is checked in Playwright axe scans (ES/PT/EN). Focus ring uses `colors.focus`; interactive targets keep visible `:focus-visible` outlines. The footer carries a localized methodological footnote that Gate S cohort-method validation is pending demographer review and bands remain provisional.

## Colors

Claude-inspired default palette:

- **Canvas** (`#faf9f5`): warm paper page background (`colors.background`).
- **Ink** (`#141413`): primary text, headings, alive dots and primary buttons (`colors.on-background`, `colors.primary`).
- **Subtle surface** (`#e8e7e3`): chips, badges, selected controls (`colors.surface-subtle`).
- **Muted ink** (`#646462`): secondary copy and captions (`colors.on-surface-variant`).
- **Border** (`#d1cfc5`) and **border-strong** (`#bab9b6`): dividers and control outlines (`colors.outline`).
- **Terracotta accent** (`#a64b2a`): subject highlight, projection/milestone markers and support accents. Raw brandmd Claude `#c6613f` failed AA at small sizes; darkened to `#a64b2a` (5.4:1 on cream).
- **Alive soft** (`#d5d4d1`), **uncertain** (`#7b7b79`), **departed** (`#d1d0cc`): ink-tinted data surfaces and dot states.
- **Compare blue** (`#3b5ba5`): comparison cohort dots and lines (`colors.compare`).
- **Focus** (`#141413`): high-contrast keyboard focus outline (`colors.focus`).

Do not encode meaning by color alone: surviving/uncertain/departed counts always have text or table equivalents.

## Typography

**Display font:** `Georgia, "Times New Roman", serif` (fallback for Anthropic's unshipped serif; headings, brand title, hero and numeric headline use `--display`). No webfont downloads; zero third-party font networks.

**Body/UI font:** system UI stack — `-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif`.

**Type scale:**
- Headings: 39px (`display`), 31px (`headline-lg`), 19–22px (`headline-md`), brand title 21.6px.
- Body / UI: 14px (`body-sm`), 16px (`body-md`), 18–20px lead copy.
- Captions / labels / badges: 11–12px (`label-sm`).

**Weights in use:** 400, 500, 600, 700.

**Line heights:** 1.18–1.25 for display/headlines, 1.55–1.56 for body, 1.4 for labels.

**Letter spacing:** `-0.015em` to `-0.02em` for display headings; default tracking elsewhere.

## Layout

**Spacing scale:** 4px base (`xs`), 8px (`sm`), 12px (`md`), 16px (`lg`), 24px (`xl`), 32px (`2xl`).

**Container:** `min(1120px, 100% - 2rem)` centered, 16px side gutters.

**Breakpoints:** single-column collapse around 760px; mobile mind map switches to a vertical list without clipped cards; family visual grid stacks under ~900px; header wraps controls without overflow at 390px.

**Radius scale:** 4px, 8px, 9.5px, 12px, 9999px (pill). Claude cards/controls use 9.5px; Linear dark uses 8px; shadcn uses 10px; projector uses 8px.

## Elevation & Depth

- **Claude paper cards:** `0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 24px -18px rgba(0, 0, 0, 0.16)` plus `1px` warm-gray borders.
- **Linear dark cards:** `0 0 0 1px rgba(255, 255, 255, 0.02), 0 24px 48px -24px rgba(0, 0, 0, 0.9), 0 0 38px -18px rgba(94, 106, 210, 0.38)`.
- **shadcn cards:** `0 1px 2px rgba(9, 9, 11, 0.05), 0 8px 24px -18px rgba(9, 9, 11, 0.14)`.
- **Projector:** flat high-contrast borders; `0 8px 22px rgba(0, 0, 0, 0.12)` when separation is needed.
- Depth is created by borders and spacing first; shadows stay subtle and never carry meaning alone.

## Shapes

**Shape language:** restrained rounded rectangles (8–10px) with pill chips/badges and circular data dots. The brand mark is a 64×64 rounded violet tile (`#4c1d95` → `#230f4a`) with a 4×4 dot cohort grid, two hollow departed dots, and one teal accent dot; animated as `brand-logo.gif` with static PNG fallback. It stays violet across all styles (including warm Claude paper).

## Components

### Buttons
- **Primary:** dark ink `#141413` background, white text, 9.5px radius, 600–700 label, min-height 44px (Claude); teal in shadcn; near-white in Linear dark.
- **Secondary/ghost:** subtle surface background (`#e8e7e3` in Claude), `1px` border, ink text; hover shifts surface/border.
- **Support button:** bordered terracotta accent (`--subject #a64b2a` on Claude), subtle surface background; never the default action of a data surface.

### Cards
- Claude surface `#faf9f5` with `1px` `#d1cfc5` border, 9.5px radius, 16px padding, subtle warm shadow.
- Feedback bars and share bars use subtle surface background and never cover the primary answer.

### Inputs & selects
- Surface background, `1px` border, 8px radius, 16px text, visible focus ring in `colors.focus`.
- Invalid death-year inputs use native validation plus a plain-language localized message.

### Tabs, chips, badges
- Tabs are button elements in a subtle rail with `aria-selected` state and arrow-key navigation.
- Chips use pill radius; theming keeps light/dark semantic tokens in sync.
- Badges pair text with border/surface; never solely color-coded.

### Data surfaces
- **Cohort crowd:** 1,000-dot canvas using alive/uncertain/departed colors; readouts above stay textual and exact.
- **Timeline:** gradient SVG line with projection stripes and dotted last-data divider; hover tooltip displays computed-only values.
- **Family timeline:** SVG cohort curves; pre-1950 modeled/literature segments are dashed until reliable UN WPP data begins in 1950; optional death marker circle and `†year` label.
- **History mind map:** radial root → category → event nodes with curved connectors, mobile vertical fallback, and an always-available accessible list alternative.

## Do's and Don'ts

- Do keep the selectable styles cohesive: only tokens, radius, display font stack, and ambient shadow differ; spacing, hierarchy and semantics stay identical.
- Do preserve the Claude warm paper palette and serif display as the default light test style; keep terracotta accents at `#a64b2a` or darker for AA text contrast.
- Do keep body text at 16px and honor `prefers-reduced-motion`.
- Do preserve zero third-party network requests, strict CSP, zero cookies/trackers, and URL-hash-only private payloads.
- Do display the pending Gate S methodological footnote in the footer until demographer review closes it.
- Don't introduce new runtime dependencies or webfonts for visual effects.
- Don't use color as the sole carrier of survival status, data status, or errors.
- Don't widen Gate S tolerances or alter numeric displays for visual polish.

## Dark Mode Overrides

`data-theme="linear"` (default on dark OS):

- Background `#08090a`; raised surface `#131418`; subtle surface `#101114`.
- Ink `#f7f8f8`; muted ink `#8a8f98`; borders `#1f2127` / `#2c2f37`.
- Alive `#4fd1c5` (soft `#123b3a`); subject `#f2a65a`; compare `#8b9cff`; brand `#b197fc`; focus `#8b9cff`.
- Card radius `8px`; ambient indigo/teal radial glow; hairline borders.
- Primary button ink `#04110f`; dark logo tile stays violet so it reads on both themes.

## Alternate Light (shadcn/ui) & Projector Overrides

`data-theme="shadcn"` / `?theme=light`: background `#fafafa`, raised `#ffffff`, subtle `#f4f4f5`, ink `#09090b`, muted `#52525b`, border `#e4e4e7`, alive/primary `#0f766e`, brand purple `#6d28d9`, subject `#b45309`, compare `#3b5ba5`, radius `10px`, system UI display font.

`data-theme="projector"`: white `#ffffff`, ink `#0a0f14`, alive `#0e5451`, brand `#5b21b6`, subject `#b35200`, compare `#1d409e`, muted `#2d3640`, borders `#5b636b`, 20px root size.
