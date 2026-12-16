# Governance, Accountability & Stop Criteria

**Status:** Active draft (`TODO — assign before circulation` slots must be filled before external launch).

## 1. Named Accountability & Effort Roles

| Role | Responsibility | Estimated Effort | Assigned Person |
| :--- | :--- | :--- | :--- |
| **Lead Maintainer** | Architecture, release sign-off, CI/hosting stewardship | ~8–10 weeks part-time | `TODO — assign before circulation` |
| **Demographer Advisor(s)** | External review of `validation_report.md`, Admin-1 bars, D11 math review | 6–10 hours across milestones | `TODO — assign before circulation` |
| **Copy & Grief Reviewer** | Review ES/PT/EN tone, relabeling, grief guidance | 4–6 hours | `TODO — assign before circulation` |
| **Notables Human Reviewers** | Sign off curated launch entries in `notables_approved.csv` | 15–25 hours total | Initial 20-entry lean queue approved by project owner `ndres` (2026-12-16); full launch pool reviewer `TODO — assign before circulation` |
| **Teacher Pilot Lead** | Coordinate 5 teachers across 2+ countries for ES/PT lesson plans | 2–3 hours/teacher | `TODO — assign before circulation` |

## 2. Decision-Making & Editorial Principles
* **Scientific transparency over aesthetics:** No Admin-1 region publishes unless it passes pre-registered numeric validation bars (`validation.json`). Failing regions fall back cleanly to national curves.
* **Notables 7-Day Correction & Removal SLA:** Any living person, family member, or visitor may request correction or removal of a notable peer entry via the in-app Report link or GitHub issue; maintainers acknowledge within 3 business days and resolve within 7 days.
* **Scope Discipline:** Items in Spec §1.2 (cut list) may only be re-introduced via a written Architecture Decision Record (`docs/adr/`).

## 3. Explicit Stop / Pivot Criteria (Committed Upfront)
1. **Validation failure:** If a region fails validation, it is withheld (national-only) until corrected.
2. **Usability / emotional harm:** If Phase 0 sessions show most 60+ testers experience the tool as distressing rather than illuminating, redesign before building the Rust production shell.
3. **6-month stewardship check:** If at 6 months there is neither classroom adoption nor external contributors, freeze the project as a zero-maintenance static archive (code + open dataset remain online at near-zero cost) rather than spending ongoing effort.
