---
version: alpha
name: "Seguimos aquí — Survivors"
description: "Sober dual-theme demographic data explorer: neutral zinc light, Linear-inspired dark, and a high-contrast projector fallback"
colors:
  background: "#fafafa"
  on-background: "#09090b"
  surface: "#ffffff"
  surface-subtle: "#f4f4f5"
  on-surface-variant: "#52525b"
  outline: "#e4e4e7"
  outline-strong: "#d4d4d8"
  primary: "#0f766e"
  on-primary: "#ffffff"
  secondary: "#6d28d9"
  on-secondary: "#ffffff"
  alive: "#0f766e"
  alive-soft: "#d9f0ed"
  uncertain: "#5e9b97"
  departed: "#d4d4d8"
  subject: "#b45309"
  compare: "#3b5ba5"
  focus: "#2563eb"
typography:
  display:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif
    fontSize: 39px
    fontWeight: 700
    lineHeight: 1.19
  headline-lg:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif
    fontSize: 31px
    fontWeight: 700
    lineHeight: 1.26
  headline-md:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif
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
  lg: 10px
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
    height: 40px
  button-secondary:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.on-background}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.lg}"
    padding: 8px
    height: 40px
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
    textColor: "{colors.on-background}"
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

**Visual character:** Sober, editorial public-data tool. The product ships two selectable styles chosen wordlessly by animated GIF swatches, plus a hidden projector fallback:

1. **shadcn/ui — neutral zinc light** (`data-theme="shadcn"`, default for light OS): `#fafafa` page, white raised surfaces, `#09090b` ink, `1px` subtle borders, `10px` card radius.
2. **Linear-inspired — dark SaaS** (`data-theme="linear"`, default for dark OS): `#08090a` page, `#131418` raised surfaces, hairline `1px` borders, ambient indigo/teal glow, `8px` radius.
3. **Projector** (`?theme=projector`, hidden fallback): white, high-contrast, `20px` root type for classrooms.

**Density:** compact-but-comfortable data UI; labels 12–14px, body 16px, headline 31–39px. Numeric readouts use `font-variant-numeric: tabular-nums`.

**Motion:** Restrained CSS/WAAPI only — entrance rise, canvas interpolation, SVG draw-in, hover/focus feedback. No runtime animation libraries, no third-party requests. `prefers-reduced-motion` swaps animated GIF swatches and the cohort logo for static PNGs and disables motion.

**Accessibility:** WCAG 2.2 AA target. Every color pairing in the palette below is checked in Playwright axe scans (ES/PT/EN). Focus ring uses `colors.focus`; interactive targets keep visible `:focus-visible` outlines.

## Colors

- **Canvas** (`#fafafa`): page background (`colors.background`).
- **Ink** (`#09090b`): primary text and headings (`colors.on-background`).
- **Surface** (`#ffffff`): cards, dialogs, inputs (`colors.surface`).
- **Subtle surface** (`#f4f4f5`): chips, badges, tab rails (`colors.surface-subtle`).
- **Muted ink** (`#52525b`): secondary copy and captions (`colors.on-surface-variant`).
- **Border** (`#e4e4e7`) and **border-strong** (`#d4d4d8`): dividers, control outlines (`colors.outline`).
- **Alive / primary** (`#0f766e`, soft `#d9f0ed`): primary actions, surviving-dot fill, positive data emphasis (`colors.primary`, `colors.alive`).
- **Brand purple** (`#6d28d9`): project title `Seguimos aquí` only, chosen for 6.8:1 contrast on `#fafafa` (`colors.secondary`).
- **Subject amber** (`#b45309`): highlighted cohort member, projection/milestone markers (`colors.subject`).
- **Compare blue** (`#3b5ba5`): comparison cohort dots and lines (`colors.compare`).
- **Uncertain** (`#5e9b97`) and **departed** (`#d4d4d8`): half-tone uncertainty dots and empty slots (`colors.uncertain`, `colors.departed`).
- **Focus** (`#2563eb`): keyboard focus outline (`colors.focus`).

Do not encode meaning by color alone: surviving/uncertain/departed counts always have text or table equivalents.

## Typography

**Primary font:** system UI stack — `-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif`. Zero webfont downloads; no third-party font networks.

**Type scale:**
- Headings: 39px (`display`), 31px (`headline-lg`), 19–22px (`headline-md`), brand title 21.6px.
- Body / UI: 14px (`body-sm`), 16px (`body-md`), 18–20px lead copy.
- Captions / labels / badges: 11–12px (`label-sm`).

**Weights in use:** 400, 500, 600, 700.

**Line heights:** 1.19–1.26 for display/headlines, 1.55–1.56 for body, 1.4 for labels.

**Letter spacing:** `-0.015em` for brand title and display headings; default tracking elsewhere.

## Layout

**Spacing scale:** 4px base (`xs`), 8px (`sm`), 12px (`md`), 16px (`lg`), 24px (`xl`), 32px (`2xl`).

**Container:** `min(1120px, 100% - 2rem)` centered, 16px side gutters.

**Breakpoints:** single-column collapse around 760px; mobile mind map switches to a vertical list without clipped cards; family visual grid stacks under ~900px; header wraps controls without overflow at 390px.

**Radius scale:** 4px, 8px, 10px, 12px, 9999px (pill). Light cards use 10px; Linear dark surfaces use 8px; projector uses 8px.

## Elevation & Depth

- **Light cards:** `0 1px 2px rgba(9, 9, 11, 0.05), 0 8px 24px -18px rgba(9, 9, 11, 0.14)`.
- **Linear dark cards:** `0 0 0 1px rgba(255, 255, 255, 0.02), 0 24px 48px -24px rgba(0, 0, 0, 0.9), 0 0 38px -18px rgba(94, 106, 210, 0.38)`.
- **Projector:** flat high-contrast borders; `0 8px 22px rgba(0, 0, 0, 0.12)` when separation is needed.
- Depth is created by borders and spacing first; shadows stay subtle and never carry meaning alone.

## Shapes

**Shape language:** restrained rounded rectangles (8–10px) with pill chips/badges and circular data dots. The brand mark is a 64×64 rounded violet tile (`#4c1d95` → `#230f4a`) with a 4×4 dot cohort grid, two hollow departed dots, and one teal accent dot; animated as `brand-logo.gif` with static PNG fallback.

## Components

### Buttons
- **Primary:** alive teal background, white text, 10px radius, 600–700 label, 8px vertical padding, min-height 40–44px.
- **Secondary/ghost:** transparent or subtle surface background, `1px` outline border, ink text; hover tints surface.
- **Support button:** bordered amber accent (`--subject`) on light/dark; never the default action of a data surface.

### Cards
- White/dark-raised surface, `1px` border, 10px (light) or 8px (dark) radius, 16px padding, subtle shadow.
- Feedback bars and share bars use subtle surface background and never cover the primary answer.

### Inputs & selects
- Surface background, `1px` border, 8px radius, 16px text, 4–8px horizontal padding, visible focus ring in `colors.focus`.
- Invalid death-year inputs use native validation plus a plain-language localized message.

### Tabs, chips, badges
- Tabs are button elements in a subtle rail with `aria-selected` state and arrow-key navigation.
- Chips use pill radius; theming keeps light/dark semantic tokens in sync.
- Badges pair text with border/surface; never solely color-coded.

### Data surfaces
- **Cohort crowd:** 1,000-dot canvas using alive/uncertain/departed colors; readouts above stay textual and exact.
- **Timeline:** gradient SVG line with projection stripes and dotted last-data divider; hover tooltip displays computed-only values.
- **Family timeline:** SVG cohort curves; pre-1950 modeled/literature segments are dashed until reliable UN WPP data begins; optional death marker circle and `†year` label.
- **History mind map:** radial root → category → event nodes with curved connectors, mobile vertical fallback, and an always-available accessible list alternative.

## Do's and Don'ts

- Do keep the two selectable styles cohesive: only tokens, radius, display font stack, and ambient shadow differ; spacing, hierarchy and semantics stay identical.
- Do use `#6d28d9` (light) / `#b197fc` (dark) / `#5b21b6` (projector) for the `Seguimos aquí` title only; use `--alive` for primary actions.
- Do keep body text at 16px and honor `prefers-reduced-motion`.
- Do preserve zero third-party network requests, strict CSP, zero cookies/trackers, and URL-hash-only private payloads.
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

`data-theme="projector"`: white `#ffffff`, ink `#0a0f14`, alive `#0e5451`, brand `#5b21b6`, subject `#b35200`, compare `#1d409e`, muted `#2d3640`, borders `#5b636b`, 20px root size.
