# ADR 0005 — Static Hosting & Zero-Third-Party-Request Guarantee

## Status

Accepted (2026-12-16)

## Context

Phase 0 needs a free, install-free preview URL now for usability testing, while production needs strict security headers, PR previews, same-origin share cards, and no backend. The project promises zero third-party network requests on normal page load, no cookies or analytics beacons, and strict CSP. GitHub Pages cannot set custom security headers, `no-transform`, or dynamic Open Graph HTML, so it cannot serve production unchanged. Cloudflare Web Analytics (`beacon.min.js`) and embedded payment or social SDKs would break the CSP and privacy promise.

## Decision

* **Phase 0 preview:** host the disposable static `prototype/` on GitHub Pages (`pages-prototype.yml`), strictly as a usability preview and never as production.
* **Production target:** Cloudflare Pages / Workers Static Assets (`main` → production, PR previews), with `_headers`, `_redirects`, and pre-rendered routes. Pre-rendered PNG share cards live in R2 behind same-origin `/cards/*`; a thin edge Worker serves dynamic OG HTML for share and `/w/*` widget routes only.
* **Zero third-party requests on page load:** all HTML, CSS, JS/WASM, self-hosted fonts, packs, and cards are same-origin. External links (feedback via pre-filled GitHub issue, country requests, citation sources, outbound share intents) open only on explicit user click. No cookies; no Cloudflare Web Analytics beacon; monitoring uses Cloudflare Edge / Zone Traffic Analytics dashboard aggregates only.
* **Headers & CSP:** `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` with `frame-ancestors *` scoped strictly to `/w/*` embed routes; `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` on `/*` (detached for `/w/*`), and `Cache-Control: no-transform` on HTML so proxies never inject scripts.
* **Privacy surface:** every allowed external endpoint and feedback path is enumerated in `PRIVACY.md`.

## Consequences

* GitHub Pages stays preview-only; production features such as custom headers and R2-backed dynamic OG HTML wait for Cloudflare Pages.
* Adding any third-party request, tracker, payment widget, or share SDK requires updating `PRIVACY.md`, the CSP, and this decision via a new ADR.
* Headers and redirect rules stay testable in CI, and the app remains deployable at near-zero cost with no custom backend.
