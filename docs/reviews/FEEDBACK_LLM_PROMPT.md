# Reviewing Prototype Feedback With an LLM

Every contextual feedback button in `prototype/` generates a zero-PII `survivors_feedback_v1` JSON payload that testers can submit in three zero-backend ways:
1. **GitHub Issue (pre-filled):** Tagged `usability`, `phase-0`, `feedback` with a fenced ```` ```json ```` block.
2. **Copy JSON:** Pasted into WhatsApp/email by testers without a GitHub account (drop into `feedback_inbox/*.json`).
3. **Download `.jsonl`:** Saved during in-person usability interviews (drop into `feedback_inbox/*.jsonl`).

## One-Command Digest for Any LLM
```bash
python3 scripts/review_feedback.py \
  --repo Ruta-Astuta/survivors \
  --local-dir feedback_inbox \
  --out docs/reviews/feedback_digest.md \
  --out-jsonl docs/reviews/feedback_digest.jsonl
```

The generated `docs/reviews/feedback_digest.md` is self-contained: paste or pass it directly to any LLM (or ask your coding agent *"Read `docs/reviews/feedback_digest.md` and produce `docs/reviews/2026-12-XX-mockup-findings.md`"*). It already includes:
* Exact quantitative counts by surface, emotional/usability signal, age/role bracket (`adult_60_plus` highlighted), `100` vs. `1,000` dot preference, language, viewport, and aggregated coarse session interactions.
* Verbatim quotes grouped by surface.
* The Phase 0 Go/No-Go evaluation rubric from `docs/specs/2026-12-16-survivors-design-rev2.md` §1.3.
