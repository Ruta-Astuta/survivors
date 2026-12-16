# Privacy Policy & Zero-Third-Party Network Guarantee

**Last updated:** 2026-12-16  
**Status:** Active policy aligned with Design Spec Rev 2.1 (Zero-Backend Cloudflare Plan)

## Core Promises

1. **Zero third-party network requests during normal page loads:** All HTML, CSS, JS/WASM, self-hosted fonts, compiled demographic packs, and R2-backed share images (`/cards/*`) are served strictly same-origin behind `Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` (with `frame-ancestors *` scoped solely to `/w/*` widget embed routes) and `Referrer-Policy: no-referrer`.
2. **No client-side analytics beacons or cookies:** Standard Cloudflare Web Analytics (`beacon.min.js`) is explicitly **disabled**, and `/*.html` includes `Cache-Control: no-transform` so edge proxies never inject scripts into responses.
3. **Edge-Only Aggregate Traffic Metrics:** Traffic volume, top paths, countries, referrers, and HTTP status codes come exclusively from **Cloudflare Edge / Zone Traffic Analytics** (server-side proxy log aggregates, `$0/mo`, zero browser beacons, zero cookies).
4. **Local-Only Session Context & Explicit-Click Feedback:** In-browser `monitor.js` records strictly coarse, non-identifying UI interaction counters (`view_loaded`, `country_selected:<ISO2>`, `dot_scale_selected:<100|1000>`, `tab_opened:*`, `widget_created:*`, `widget_guess_submitted:<under|within|over>`, etc.) **in local tab memory only** — making **zero** network requests. That coarse summary is included *only* if a visitor explicitly opens the Feedback dialog and chooses to submit via GitHub Issue, Copy JSON, or Download JSON.
5. **Family View (`#f=v1&…`) & Personalized Widgets (`#w=v1&…`):** Family timelines and personalized widget recipient labels/greetings live strictly inside the URL hash fragment (`#…`), which browsers never transmit to web servers. Family view payloads may optionally include a family member's year of death; it is stored only in the same fragment along with the label and birth year (never sent to servers, readable by anyone holding the link). **Important clarity:** A `#fragment` link is *not encrypted* — anyone holding the link can read the labels and short greeting inside it. Fragment payloads are plain-text sanitized (zero HTML/URLs) and strictly length-capped.

## Network Endpoint Table

| Purpose | Destination | When Triggered | Data Sent |
| :--- | :--- | :--- | :--- |
| **Core demographic app, fonts, packs, `/cards/*`** | Same origin only (`'self'`) | Normal browsing | Standard HTTP GET only; zero cookies, zero tracking headers |
| **Traffic monitoring** | Cloudflare Edge proxy logs (dashboard only) | Normal browsing | Aggregate edge counts (status, path, country, referrer); zero browser JS |
| **Feedback, country requests & notable reports** | External link (`github.com/Ruta-Astuta/survivors/issues/new`) or local Copy/Download JSON | **Only on explicit user click** | Only the structured JSON & comment explicitly reviewed and submitted by the user |
