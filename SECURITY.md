# Security Policy

## Reporting a Vulnerability Privately

**Please do not open a public GitHub issue for security vulnerabilities.**

To report a security issue (such as XSS in pre-rendered HTML/SVG share cards, Content Security Policy bypasses, supply-chain dependency issues, or accidental data/privacy leaks):

1. Use **GitHub Private Vulnerability Reporting** under this repository's **Security → Advisories → Report a vulnerability** tab.
2. Include a clear description of the vulnerability, affected file(s) or route(s), reproduction steps, and potential impact.

## Response Expectations

* **Acknowledgment:** Within 3 business days.
* **Initial assessment & remediation timeline:** Within 7 business days.
* **Coordinated disclosure:** Once a fix is verified and released, we will publish a concise advisory and credit the reporter (unless anonymity is requested).

## Scope Notes

* The production web application is a static site with `#![forbid(unsafe_code)]` across all Rust crates, zero cookies, and no custom backend.
* `prototype/` is a local disposable usability mockup and is never deployed to production.
* For demographic data errors or notable-peer removal requests (non-security), please use the standard issue templates or the documented 7-day correction/removal process in `governance/GOVERNANCE.md`.
