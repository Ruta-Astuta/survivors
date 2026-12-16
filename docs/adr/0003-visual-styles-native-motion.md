# ADR 0003 — Two Visual Styles, Wordless GIF Swatches & Native CSS/WAAPI Motion

## Status

Accepted (2026-12-17)

## Context

The UI must meet WCAG 2.2 AA, respect `prefers-color-scheme` and `prefers-reduced-motion`, and fit a strict `style-src 'self'` CSP with zero third-party requests. The project evaluated Motion AI Kit, Ola, Cult UI, and anime.js patterns but ships a zero-dependency prototype and a lean WASM shell. Adding an animation runtime for a handful of transitions is hard to justify, and tweening headline figures would violate the Zero Invented Numbers rule.

## Decision

* **Exactly two selectable visual styles:** shadcn/ui neutral zinc light (`data-theme="shadcn"`, default on light OS; rounded-lg cards, subtle borders) and Linear-inspired dark SaaS (`data-theme="linear"`, default on dark OS; hairline 1px borders, ambient glow). `prefers-color-scheme` selects the default when no theme parameter is present; legacy `?theme=dark|light` map to Linear/shadcn. `?theme=projector` remains an explicit high-contrast accessibility fallback.
* **Wordless GIF style picker:** two small animated GIF swatches (`style-shadcn.gif`, `style-linear.gif`, 64×40) in 44 px buttons, generated offline with dev-only `gifenc`, with localized `aria-label`/`title` and `aria-pressed`; no visible words on the swatches.
* **Native motion only:** CSS transitions/keyframes, WAAPI (SVG line draw), and `requestAnimationFrame`. Adopt Ola-style interruptible canvas interpolation between computed endpoints; displayed readouts always snap immediately to the final computed integers. `prefers-reduced-motion` renders the settled static state.
* **No runtime animation dependency:** Motion, Ola, anime.js, and React/Cult UI code are not bundled. Visual patterns (Shadow Card surface, gradient timeline + calm tooltip) are reimplemented in plain CSS/SVG/JS.

## Consequences

* CSP stays `'self'`-only and the prototype keeps zero runtime dependencies; style swatches work without external fonts or scripts.
* Accessibility tests run with `reducedMotion: 'reduce'` and verify both style token sets and the GIF picker.
* Revisiting Motion or anime.js for production (for example interruptible layout or shared-element transitions) requires measured Brotli cost, a new ADR, and reduced-motion parity.
