# Sponsorship platforms research & priority order (2026-12-17)

Scope: choose which channels to incorporate into `.github/FUNDING.yml` and the project's non-profit setup first, given Survivors' constraints: zero-fee/low-fee open-source project, fiscal sponsor not yet active, likely maintainer payouts in Colombia, Spanish/Portuguese/English audience, US 501(c)(3) tax-deductible option desirable for grants/US donors, and the trust rule that no unverified donation link is shown in the UI.

## Recommendation: incorporate first

1. **Apply to HCB (Hack Club's fiscal sponsorship) first — then enable GitHub Sponsors with Hack Club as the fiscal host.**
   - HCB is a 501(c)(3) (The Hack Foundation, EIN 81-2908499), explicitly accepts adult-led open-source software projects and groups in 40+ countries; flat **7%** on incoming funds, including credit-card processing, no setup/monthly/minimum fees; reimbursements/contractor payouts abroad via wire or Wise; books can be made public with Transparency Mode; support is English-only. Source: <https://help.hcb.hackclub.com/en/articles/15409923-who-can-apply-for-fiscal-sponsorship>, <https://help.hcb.hackclub.com/en/articles/15409723-what-is-fiscal-sponsorship-and-how-is-it-different-from-starting-my-own-501-c-3>, <https://hackclub.com/hcb>.
   - GitHub Sponsors supports **Hack Club as a fiscal host**; HCB confirms organizations with open-source projects can connect GitHub Sponsors with Hack Club as fiscal host and donations arrive in HCB with **only the standard 7% fiscal-sponsorship fee and no extra processing fee**; fiscal host must be chosen during GitHub Sponsors sign-up (switching later requires GitHub Support). Sources: <https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors/using-a-fiscal-host-to-receive-github-sponsors-payouts>, <https://help.hcb.hackclub.com/en/articles/16609038-collecting-donations-with-github-sponsors>.
   - GitHub Sponsors itself has no fee on sponsorships from personal accounts and up to **6%** on organization-account sponsorships (3% card + 3% GitHub service; invoiced billing removes the 3% card part). Colombia is on GitHub's supported receiving-region list, but choosing a fiscal host at signup protects the US 501(c)(3) tax-deductible route. Sources: <https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors>, <https://docs.github.com/en/sponsors/sponsoring-open-source-contributors/about-sponsorships-fees-and-taxes>.
   - Current status of `Ruta-Astuta`: GitHub organization exists, but `hasSponsorsListing` is **false** (checked via GitHub GraphQL 2026-12-17), so do **not** publish `github: [Ruta-Astuta]` in `FUNDING.yml` yet. Sequence: HCB application → create HCB project page → GitHub Sponsors signup for `Ruta-Astuta` selecting **This organization is using a fiscal host → Hack Club** → add HCB project URL → after approval, uncomment `github` + `custom` HCB URL in `.github/FUNDING.yml`.
   - Tax note: US 501(c)(3) receipts are US-deductible only; never promise deductibility in Colombia, Spain or other countries without a local qualifying host.

2. **LFX Crowdfunding (Linux Foundation) — second channel for corporate sponsors/grants, 0% fees.**
   - Open to **any open source project** (manual Linux Foundation review); 501(c)(6) fiscal host; **0% platform fees** (Linux Foundation underwrites platform/payment processing until USD 10M raised); donations are one-time or monthly, **USD only**, funds disbursed within ~5 business days via reimbursement, every donation/expense public. Corporate sponsors get tax-advantaged (business) contributions, **not** a 501(c)(3) charitable deduction. Sources: <https://crowdfunding.linuxfoundation.org/for-projects>, <https://crowdfunding.linuxfoundation.org/docs/getting-started/faq>, <https://crowdfunding.linuxfoundation.org/docs/initiatives/create-initiative>.
   - Good second because 0% fee and Linux Foundation trust help corporate sponsorships, but slower/manual and not a substitute for HCB's US charity status/GitHub-native button. Put `lfx_crowdfunding` in `FUNDING.yml` only after an initiative is approved (use `lfx_crowdfunding`, not legacy `community_bridge`).

3. **Ko-fi — optional third for simple one-time tips outside GitHub (evaluate after HCB is live).**
   - New pages start on Standard (5% on all payments); Ko-fi Free can opt out to **0% on one-time tips** (5% on monthly tips/memberships/shop), plus PayPal/Stripe processing; payouts go directly to your PayPal/Stripe (no balance/minimum). Stripe is not available for Colombia, but **PayPal works in Colombia for cross-border send/receive/withdraw** and Ko-fi says PayPal works in 200+ countries when Stripe isn't available. Sources: <https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee>, <https://help.ko-fi.com/hc/en-us/articles/360009265834-Can-I-use-Stripe-in-my-country>, <https://help.ko-fi.com/hc/en-us/articles/115003980093-How-do-I-get-paid>, <https://developer.paypal.com/payouts/supported-features>.
   - Caveat: not tax-deductible, belongs to the recipient's income, and Colombia PayPal is cross-border-only; test a small payout before publishing; keep hidden until verified (trust rule). HCB's own donation form already accepts cards, so Ko-fi is optional rather than required.

## Defer / do not adopt now

| Channel (`FUNDING.yml` key) | Why not first | When to revisit |
| :--- | :--- | :--- |
| **Patreon** (`patreon`) | New pages published after 2025-08-04 pay **10% platform fee** + processing (2.9% + $0.30 card; 3.9% + $0.30 non-US PayPal), 2.5% currency conversion and payout fees; membership/perks format is poor fit for a donation-only public-data tool. Colombia payouts exist via PayPal/USD→COP bank transfer. | Only if offering member-only content/community perks. |
| **Polar** (`polar`) | Merchant of Record for selling products/subscriptions: Starter **5% + $0.50** (+1.5% international cards), paid plans $20–$400/mo; not a charity/donation rail. Colombia payouts supported. | If selling paid classroom packs/workshops/support plans later. |
| **Liberapay** (`liberapay`) | 0% platform fee (processor ~3% Stripe / ~5% PayPal) but recurring-only; Colombia is in Liberapay's "barely supported" group (PayPal only, no Stripe, donations can't be grouped). | If a low-fee recurring-only option is wanted and PayPal recurring works. |
| **Open Collective** (`open_collective`) | Open Source Collective (501(c)(6)) charges **10% host fee** plus processor fees and gifts are not tax-deductible; dominated by HCB (7%, 501(c)(3)) and LFX (0%, 501(c)(6)). Open Collective Foundation closed in 2024. | Only if a transparent collective budget with another host is required. |
| **Buy Me a Coffee** (`buy_me_a_coffee`) | 5% platform fee + Stripe 2.9% + $0.30 + payout/international/subscription surcharges; **Colombia is not on Buy Me a Coffee's payout country list** (dated 2026-10-09). | Only with a US/HCB entity payout setup; otherwise unavailable. |
| **Code for Science & Society** (via `custom`, not a FUNDING.yml key) | Strong public-interest science sponsor, but official FAQ/agreement list **15%** administrative fee on gross receipts (20% government grants), minimum annual revenue **$25,000** / minimum annual fee **$3,750**, board approval + advisory committee. | Later if pursuing research grants at ≥$25k/yr scale; HCB is faster/cheaper for launch. |
| **thanks.dev** (`thanks_dev`) | Distributes donors' funds across their **dependency tree** (5% commission donor-side); Survivors is an end-user app, not a dependency libraries rely on. | Register later only if the Rust crates get adopted as dependencies. |
| **Tidelift** (`tidelift`) | Enterprise subscription for maintainers of widely used packages; requires package ecosystem + enterprise demand, not a general donation page. | Not planned. |
| **IssueHunt** (`issuehunt`) | Bounty platform for specific issues, not recurring/general project sponsorship. | Optional for scoped bounties later. |
| **Community Bridge** (`community_bridge`) | Legacy Linux Foundation brand; use `lfx_crowdfunding` instead. | Never add both. |

## Proposed `.github/FUNDING.yml` order (fail-closed until verified live)

`.github/FUNDING.yml` is committed with the selected order000 but every entry is commented out until its account/listing is live. Do not enable a link before verifying it (matches `docs/reviews/2026-12-16-site-and-repo-professionalism-review.md` trust finding and the current prototype "verified channels only" support dialog).

When HCB + GitHub Sponsors are live:

```yaml
github: [Ruta-Astuta]
custom: ["https://hcb.hackclub.com/<project-slug>"]
```

Then add in order if adopted: `lfx_crowdfunding: <initiative-slug>` (after approval), `ko_fi: <verified-handle>` (optional), and later `polar` only for paid products. Leave `patreon`, `open_collective`, `buy_me_a_coffee`, `liberapay`, `tidelift`, `issuehunt`, `thanks_dev`, `community_bridge` unset for now.

## Action checklist

- [ ] Submit HCB fiscal sponsorship application (adult-led open-source project; note Colombia/foreign reimbursement setup).
- [ ] After HCB approval: create public HCB project page, enable Transparency Mode, save project URL.
- [ ] Sign up GitHub Sponsors for organization `Ruta-Astuta` choosing fiscal host **Hack Club** (must be chosen at signup), enter HCB URL.
- [ ] Uncomment `github` + `custom` in `.github/FUNDING.yml`; verify they load logged out and without redirects to generic homepages.
- [ ] Update support dialog copy/links with verified URLs and US-only deductibility note (only after the above).
- [ ] Optional later: LFX Crowdfunding application (0% fees, corporate sponsors); Ko-fi after test payout.
