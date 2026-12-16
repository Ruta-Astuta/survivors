# Privacy Policy & Network Endpoint Allowlist

**Last updated:** 2026-12-16  
**Status:** Draft policy aligned with Design Spec Rev 2.1 (D3 Option B & D7)

## Core Promises

1. **No user accounts, no passwords, no ads, and no tracking cookies.**
2. **Zero third-party requests on core demographic views:** All stylesheets, scripts, WebAssembly binaries, fonts, and compiled demographic packs are self-hosted on our static host (Cloudflare Pages) behind strict `Content-Security-Policy` and `Referrer-Policy` headers.
3. **No personal demographic queries stored:** Selecting an age, country, or region runs locally in your browser.
4. **Family View (`#f=v1&…`):** Family timelines are encoded inside the URL hash fragment (`#…`), which browsers never transmit to web servers. **Important clarity:** A `#fragment` link is *not encrypted* — anyone you share the link with can read the labels, birth years, and places inside it. Fragment payloads are strictly length-capped.

## Allowed External Endpoints (Explicit Allowlist)

Because the site has no custom backend, optional community features (unsupported-country notification opt-in, notable-peer report/removal requests, optional 2-question anonymous end-of-visit feedback, and aggregate cookieless visit counts) may connect **only** to named, privacy-respecting third-party processors configured at build time and listed below:

| Purpose | Configured Processor | Data Sent | Retention / Notes |
| :--- | :--- | :--- | :--- |
| **Core demographic app & fonts** | Self-hosted static origin only | None | Zero third-party requests |
| **Cookieless aggregate traffic** | `TODO — confirm before launch` (candidate: Cloudflare Web Analytics / edge aggregate counter) | Aggregate page views only (no cookies, no cross-site tracking; IP held transiently in edge memory if rate-limiting and never stored) | Monthly aggregate summary published openly |
| **Country requests, notable reports & micro-feedback** | `TODO — confirm before launch` (candidate: named GDPR-compliant form processor; falls back to GitHub issue templates when unconfigured) | Only fields explicitly submitted by the user (optional email strictly single-purpose for country launch notice, one-click unsubscribe) | Deleted on request or after country launch notice is sent |

Any change to this allowlist requires a pull request updating both `PRIVACY.md` and the `_headers` `Content-Security-Policy` directive.
