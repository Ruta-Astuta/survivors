# Sitemap + Leptos SSR/prerendering evaluation (2026-12-17)

## 1. Sitemap.xml implemented for the live prototype

- Added `scripts/generate_sitemap.py` (Python stdlib only) writing `prototype/sitemap.xml` and `prototype/robots.txt` for the GitHub Pages prototype base URL `https://ruta-astuta.github.io/survivors/`.
- **Sitemap URLs (4):** x-default `/`, `/?lang=es`, `/?lang=pt`, `/?lang=en`; each `<url>` carries `xhtml:link rel="alternate"` entries for `x-default`, `es`, `pt`, `en`; `lastmod` = `2026-12-17`.
- `prototype/robots.txt` allows crawling and points to `Sitemap: https://ruta-astuta.github.io/survivors/sitemap.xml`.
- `prototype/index.html` now declares static `hreflang` alternates and an id/data-base canonical link; `mockup.js` keeps `canonical` and `og:url` aligned to `?lang=<active>` as the UI language changes. This avoids exposing hash-private `#f=v1`/`#w=v1` payloads to canonical URLs.
- The generator accepts `--base-url`, `--out-dir`, `--lastmod`, and `--check`, so the same script can generate the production Cloudflare Pages sitemap once the canonical domain and path routes (`/{lang}/...`) are final. Do not commit a guessed production domain.
- Verification: `scripts/test_generate_sitemap.py` checks XML parsing, 4 URLs, hreflang alternates, robots line, and `--check` drift detection (wired into CI); Playwright smoke checks `/sitemap.xml`, `/robots.txt`, canonical and 4 `hreflang` links (23 tests pass).

## 2. Leptos SSR vs prerendering evaluation

**Current state:** `crates/survivors-web` is a thin Leptos 0.7 **CSR** app (`leptos` feature `csr`, Trunk build, `mount_to_body`), fetching `/packs/CO.json` same-origin after WASM boot. `survivors_core::route::parse_route` already defines path routes (`/{lang}/`, `/{lang}/{iso2}/{region?}/{birth_year}`, `/request/{iso2}`, `/{lang}/whats-new`), and Cloudflare `_redirects` maps `/` → `/es/` and all paths to `/index.html` SPA fallback. There is no server runtime or per-route static HTML yet. The WASM release is ~95 KB Brotli and CSP is strict (`script-src 'self' 'wasm-unsafe-eval'`, no `'unsafe-inline'`).

| Option | What it buys | Costs / risks | Verdict |
| :--- | :--- | :--- | :--- |
| **A. Full Leptos SSR runtime** (Axum/Actix or Cloudflare Worker/Pages Function + hydrate) | Per-request HTML, instant first answer/meta, SEO for every path | Requires splitting `ssr`/`csr` features, hydration data, server/edge runtime and CPU budget; Leptos hydration bootstrap must be externalized to preserve strict CSP; adds server ops/attack surface and dependencies to a zero-backend static app; Cloudflare free 10 ms CPU ceiling | **Not now** |
| **B. Build-time static prerender with Leptos SSR** (`render_to_string` + hydrate) | Static crawlable HTML for route hubs with real Leptos markup | Needs custom build binary/`cargo-leptos` toolchain, SSR+CSR feature split, `leptos_meta`/hydration markers, externalized script; file count explodes for every cohort/Admin-1 year route (10 countries × 3 langs × ~77 years ≈ 2,300 national pages; ~285 Admin-1 regions × years × 3 langs far exceeds Cloudflare Pages Free 20k-file cap). Still needs an edge Worker/R2 for dynamic share/OG cards per Spec D9 | **Only bounded hub routes later** |
| **C. Static HTML shells + CSR app + edge meta Worker (recommended)** | Crawlable canonical/hreflang/title/description/noscript answer for `/es/`, `/pt/`, `/en/`, `/whats-new` and dynamic share routes; keeps WASM app, Trunk, strict CSP, static hosting | Small build step to emit static shells; edge Worker (1–2 ms CPU) for deep-link OG HTML + pre-rendered R2 cards; needs canonical domain/routes finalized | **Adopt incrementally in Task 5/6** |
| **D. Stay pure CSR** (today) | Zero extra tooling | Blank shell/social previews for route URLs; current prototype `sitemap.xml` covers only the single-page language URLs | **Current baseline** |

**Recommendation:** do **not** migrate to full Leptos SSR now. The product is static-hosted, zero-backend, privacy-first, and already has a tiny WASM bundle; full SSR adds runtime/toolchain/CSP complexity without a demonstrated need. At Task 5/6 (when the canonical production domain and validated route list exist):
1. Add **prerendered static HTML shells** for the 3 language homes, `/whats-new` in ES/PT/EN, and selected high-value cohort routes using a small build-time generator (or Leptos SSR `render_to_string` only if we need shared component markup and accept the feature split); canonical/hreflang + `<noscript>` pre-WASM answer in each shell, no inline scripts/styles.
2. Use a **tiny edge Worker** for dynamic deep-link OG/meta (Spec D9), pointing `og:image` to pre-rendered R2 cards; never enumerate all cohort/Admin-1 URLs as static files.
3. Generate `sitemap.xml` at build time from the manifest/validated routes (and use a sitemap index if route count grows), with `xhtml:link` alternates from one route table shared by shells/sitemap.
4. Revisit full Leptos SSR only if server-rendered dynamic HTML becomes a real requirement; record an ADR with measured bundle/CPU/CSP impact before switching.

## 3. Production sitemap next step

When the Cloudflare Pages canonical domain is confirmed, run:

```bash
python3 scripts/generate_sitemap.py --base-url "https://<canonical-domain>/" --out-dir crates/survivors-web/public-or-static
```

and include the missing path routes (`/{lang}/`, `/{lang}/whats-new`, validated cohort hubs) in the generator; commit the generic generator first, not a domain-guessed XML file.

## 4. Decision (2026-12-17)

User approved the static-shells recommendation. The implementation plan (`docs/plans/2026-12-16-survivors-implementation-plan.md`) was reviewed and updated:
- **Task 5** now includes the build-time static HTML shells generator for `/es/`, `/pt/`, `/en/`, `/{lang}/whats-new` and selected high-value cohort routes (canonical/hreflang/OG/`<noscript>`, zero inline scripts/styles), one shared route manifest/table feeding shells + `sitemap.xml`/`robots.txt` + canonical/hreflang + the tiny edge Worker dynamic OG/meta (pointing at pre-rendered R2 cards), bounded hub routes only (Cloudflare Pages Free 20k-file cap), and ADR 0008 to record the generator choice (plain build-time generator vs Leptos SSR `render_to_string`, no full SSR runtime).
- **Task 6** wires canonical/hreflang and Support modal to verified channels only.
- **Task 7** generates and verifies the production sitemap/robots from the final validated route manifest + confirmed canonical domain.
- Full Leptos SSR remains **not adopted**; revisit only with an ADR measuring CSP/CPU/bundle/file-count impact.
