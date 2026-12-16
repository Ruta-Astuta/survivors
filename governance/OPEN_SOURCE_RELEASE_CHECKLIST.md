# Open-Source Release & Continuity Checklists

Adapted from the [Georgia Tech Open Source Program Office (OSPO)](https://ospo.cc.gatech.edu/how-to-make-a-project-open-source-paragraph/) release guidelines.

## Pre-Public-Release Checklist
- [ ] **Author Consent & IP Check:** Confirm every contributor has consented to dual-licensing under `MIT OR Apache-2.0` (DCO `Signed-off-by` on commits) and check any institutional/grant obligations.
- [ ] **License & Third-Party Audit:** Run `cargo deny check` and verify `THIRD_PARTY_NOTICES.md` + `CREDITS.md` + `governance/DATA_ATTRIBUTION.md` cover every runtime dependency and dataset.
- [ ] **Secrets & Hygiene Scan:** Confirm zero `.env`, API keys, credentials, or machine-specific local paths appear in git history; confirm `.env.example` contains only dummy values.
- [ ] **Placeholder Cleanup:** Replace every `TODO — assign before circulation` / `TODO — confirm before launch` slot in `README.md`, `PRIVACY.md`, `governance/GOVERNANCE.md`, and `governance/NONPROFIT_SETUP.md`.
- [ ] **Scientific Gate:** Publish `validation.json` and `validation_report.md`; confirm zero invented demographic digits appear anywhere in docs, UI, or share cards.
- [ ] **Usability & Accessibility Gate:** Record Phase 0 usability findings (8–10 people, half 60+) + 5-teacher pilot + WCAG 2.2 AA check.
- [ ] **Bus-Factor Continuity:** Verify `governance/ACCESS_AND_CONTINUITY.md` lists two independent admins for every critical account.
