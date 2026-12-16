#!/usr/bin/env python3
"""Offline unit test for scripts/review_feedback.py."""

import json
import os
import subprocess
import sys
import tempfile


def main() -> int:
    with tempfile.TemporaryDirectory() as td:
        inbox = os.path.join(td, "inbox")
        os.makedirs(inbox)

        rec1 = {
            "schema": "survivors_feedback_v1",
            "timestamp_utc": "2026-12-16T15:00:00Z",
            "surface": "cohort_crowd",
            "role": "adult_60_plus",
            "signal": "moving_curious",
            "dots_pref": "100",
            "comment": "Con 100 puntos me sentí más tranquila; muy claro el punto amarillo.",
            "context": {"lang": "es", "theme": "light", "dot_scale": 100, "country": "CO", "viewport_bucket": "mobile"},
            "session_events": {"view_loaded": 1, "dot_scale_selected:100": 1},
        }
        rec2 = {
            "schema": "survivors_feedback_v1",
            "timestamp_utc": "2026-12-16T15:05:00Z",
            "surface": "widget_player",
            "role": "teacher",
            "signal": "clear_useful",
            "dots_pref": "1000",
            "comment": "Adivinar antes de ver el dato engancha muchísimo en clase.",
            "context": {"lang": "es", "theme": "projector", "dot_scale": 1000, "country": "CO", "viewport_bucket": "desktop"},
            "session_events": {"widget_guess_submitted:under": 1, "widget_join_cta_clicked": 1},
        }

        # Write one as .jsonl (with a duplicate to test dedup) and one as fenced GitHub issue markdown
        with open(os.path.join(inbox, "session.jsonl"), "w", encoding="utf-8") as f:
            f.write(json.dumps(rec1) + "\n")
            f.write(json.dumps(rec1) + "\n")
        with open(os.path.join(inbox, "issue.md"), "w", encoding="utf-8") as f:
            f.write("### Comentario\nAdivinar antes...\n```json\n" + json.dumps(rec2, indent=2) + "\n```\n")

        out_md = os.path.join(td, "digest.md")
        out_jsonl = os.path.join(td, "digest.jsonl")
        script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "review_feedback.py")

        subprocess.run(
            [sys.executable, script, "--offline", "--local-dir", inbox, "--out", out_md, "--out-jsonl", out_jsonl],
            check=True,
        )

        with open(out_md, "r", encoding="utf-8") as f:
            md = f.read()
        with open(out_jsonl, "r", encoding="utf-8") as f:
            lines = [ln for ln in f.read().splitlines() if ln.strip()]

        assert len(lines) == 2, f"Expected 2 deduplicated records, got {len(lines)}"
        assert "Total valid feedback items:** `2`" in md, "Missing total count"
        assert "`adult_60_plus`: `1`" in md, "Missing 60+ count"
        assert "Con 100 puntos me sentí más tranquila" in md, "Missing rec1 quote"
        assert "widget_guess_submitted:under" in md, "Missing aggregated session event"
        print("PASS: review_feedback.py extracted, deduplicated, and rendered LLM digest cleanly.")
        return 0


if __name__ == "__main__":
    sys.exit(main())
