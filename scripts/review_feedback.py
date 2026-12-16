#!/usr/bin/env python3
"""
Survivors Phase 0 & Production Feedback Aggregator for LLM Review (Python 3 stdlib only).

Collects structured `survivors_feedback_v1` JSON records from:
  1. GitHub Issues labeled `feedback` / `usability` (via `gh issue list`, skipped with `--offline`)
  2. Local `.json`, `.jsonl`, or `.md` files (e.g. downloaded in-person session `.jsonl` or WhatsApp pastes)

Emits:
  - Canonical deduplicated NDJSON (`--out-jsonl`)
  - Ready-to-paste LLM Review Packet Markdown (`--out`) with quantitative tallies,
    surface-by-surface verbatim quotes, 60+ sentiment breakdown, and Phase 0 Go/No-Go rubric.

Usage:
  python3 scripts/review_feedback.py --repo Ruta-Astuta/survivors --local-dir feedback_inbox --out docs/reviews/feedback_digest.md
  python3 scripts/review_feedback.py --offline --local-dir feedback_inbox --out /tmp/digest.md
"""

import argparse
import collections
import datetime
import json
import os
import re
import subprocess
import sys

FENCED_JSON_RE = re.compile(r"```json\s*(\{.*?\})\s*```", re.DOTALL)


def extract_records_from_text(text: str, origin: str) -> list[dict]:
    records: list[dict] = []
    # 1. Try fenced ```json ... ``` blocks (GitHub issue bodies / Markdown notes)
    for match in FENCED_JSON_RE.finditer(text):
        try:
            obj = json.loads(match.group(1))
            if isinstance(obj, dict) and obj.get("schema") == "survivors_feedback_v1":
                obj["_origin"] = origin
                records.append(obj)
        except json.JSONDecodeError:
            continue
    if records:
        return records

    # 2. Try single JSON document or array
    stripped = text.strip()
    if not stripped:
        return []
    try:
        parsed = json.loads(stripped)
        if isinstance(parsed, dict) and parsed.get("schema") == "survivors_feedback_v1":
            parsed["_origin"] = origin
            return [parsed]
        if isinstance(parsed, list):
            for item in parsed:
                if isinstance(item, dict) and item.get("schema") == "survivors_feedback_v1":
                    item["_origin"] = origin
                    records.append(item)
            return records
    except json.JSONDecodeError:
        pass

    # 3. Try NDJSON (.jsonl — one JSON object per line)
    for idx, line in enumerate(stripped.splitlines(), start=1):
        line = line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
            if isinstance(obj, dict) and obj.get("schema") == "survivors_feedback_v1":
                obj["_origin"] = f"{origin}:L{idx}"
                records.append(obj)
        except json.JSONDecodeError:
            continue
    return records


def load_local_dir(local_dir: str) -> list[dict]:
    if not local_dir or not os.path.isdir(local_dir):
        return []
    found: list[dict] = []
    for root, _, files in os.walk(local_dir):
        for fname in sorted(files):
            if not fname.endswith((".json", ".jsonl", ".md", ".txt")):
                continue
            path = os.path.join(root, fname)
            with open(path, "r", encoding="utf-8", errors="replace") as f:
                found.extend(extract_records_from_text(f.read(), os.path.relpath(path, local_dir)))
    return found


def load_github_issues(repo: str) -> list[dict]:
    if not repo:
        return []
    cmd = [
        "gh",
        "issue",
        "list",
        "--repo",
        repo,
        "--label",
        "feedback",
        "--state",
        "all",
        "--limit",
        "200",
        "--json",
        "number,title,body,createdAt,url",
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    except (FileNotFoundError, subprocess.CalledProcessError) as exc:
        print(f"Warning: could not fetch GitHub issues ({exc}); continuing with local files.", file=sys.stderr)
        return []
    issues = json.loads(proc.stdout or "[]")
    found: list[dict] = []
    for iss in issues:
        origin = f"gh#{iss.get('number')}"
        recs = extract_records_from_text(iss.get("body") or "", origin)
        for r in recs:
            r["_issue_url"] = iss.get("url", "")
        found.extend(recs)
    return found


def deduplicate(records: list[dict]) -> list[dict]:
    seen = set()
    out = []
    for rec in records:
        key = (
            rec.get("timestamp_utc", ""),
            rec.get("surface", ""),
            rec.get("comment", "").strip(),
        )
        if key in seen:
            continue
        seen.add(key)
        out.append(rec)
    out.sort(key=lambda r: r.get("timestamp_utc", ""))
    return out


def render_markdown_digest(records: list[dict], repo: str) -> str:
    now = datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
    by_surface = collections.Counter(r.get("surface", "unknown") for r in records)
    by_signal = collections.Counter(r.get("signal", "unknown") for r in records)
    by_role = collections.Counter(r.get("role", "unspecified") for r in records)
    by_dots = collections.Counter(r.get("dots_pref", "no_preference") for r in records)
    by_viewport = collections.Counter((r.get("context") or {}).get("viewport_bucket", "unknown") for r in records)
    by_lang = collections.Counter((r.get("context") or {}).get("lang", "unknown") for r in records)

    agg_events: collections.Counter[str] = collections.Counter()
    for r in records:
        for ev, cnt in (r.get("session_events") or {}).items():
            if isinstance(cnt, int):
                agg_events[ev] += cnt

    adult60 = [r for r in records if r.get("role") == "adult_60_plus"]
    uncomfortable_60 = [r for r in adult60 if r.get("signal") == "uncomfortable_tone"]

    lines = [
        "# Survivors — Structured Feedback Digest for LLM Review",
        "",
        f"- **Generated:** {now}",
        f"- **Repository:** `{repo or 'local-only'}`",
        f"- **Total valid feedback items:** `{len(records)}` (of which `adult_60_plus`: `{len(adult60)}`, `uncomfortable_tone` among 60+: `{len(uncomfortable_60)}`)",
        "",
        "---",
        "",
        "## Instructions for the Reviewing LLM",
        "",
        "Analyze the structured feedback below against the **Phase 0 Exit Criteria** (`docs/specs/2026-12-16-survivors-design-rev2.md` §1.3) and return:",
        "1. **Go / No-Go Grief & Tone Verdict:** Do 60+ testers experience the prototype as illuminating or distressing? Quote verbatim evidence.",
        "2. **Top 3 Confusion Hotspots (Ranked by Surface):** Which UI element or copy caused misreadings (e.g., half-tone dots, coverage stripe, map vs. search, widget guess)? Propose exact copy/UI fixes.",
        "3. **100 vs. 1,000 Dots & Name Recommendation:** Synthesize quantitative tallies + qualitative reasoning.",
        "4. **Widget Creator & Shareability Signal:** Are recipients understanding the guess-before-reveal flow and clicking through to explore/join?",
        "5. **Concrete GitHub Issues / Spec Edits:** Output up to 5 concrete, prioritized action items ready to turn into PRs.",
        "",
        "---",
        "",
        "## Quantitative Summary",
        "",
        "### By Surface",
        "| Surface | Count |",
        "| :--- | ---: |",
        *[f"| `{k}` | {v} |" for k, v in by_surface.most_common()],
        "",
        "### By Signal",
        "| Signal | Count |",
        "| :--- | ---: |",
        *[f"| `{k}` | {v} |" for k, v in by_signal.most_common()],
        "",
        "### By Role / Age Bracket",
        "| Role | Count |",
        "| :--- | ---: |",
        *[f"| `{k}` | {v} |" for k, v in by_role.most_common()],
        "",
        "### Dot Scale Preference (`100` vs. `1,000`) & Context",
        f"- **Dots preference:** {dict(by_dots)}",
        f"- **Language:** {dict(by_lang)}",
        f"- **Viewport:** {dict(by_viewport)}",
        f"- **Aggregated zero-PII session events:** {dict(agg_events.most_common(12))}",
        "",
        "---",
        "",
        "## Verbatim Feedback Grouped by Surface",
        "",
    ]

    grouped: dict[str, list[dict]] = collections.defaultdict(list)
    for r in records:
        grouped[r.get("surface", "unknown")].append(r)

    for surface in sorted(grouped.keys()):
        lines.append(f"### Surface: `{surface}` ({len(grouped[surface])})")
        for r in grouped[surface]:
            ctx = r.get("context") or {}
            lines.append(
                f"- **[{r.get('signal')}]** *(role: `{r.get('role')}`, dots_pref: `{r.get('dots_pref')}`, "
                f"lang: `{ctx.get('lang')}`, theme: `{ctx.get('theme')}`, viewport: `{ctx.get('viewport_bucket')}`, "
                f"country: `{ctx.get('country')}`, origin: `{r.get('_origin')}`)*"
            )
            lines.append(f"  > {r.get('comment', '').replace(chr(10), ' ')}")
        lines.append("")

    return "\n".join(lines).strip() + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Compile Survivors feedback into an LLM-ready review digest.")
    parser.add_argument("--repo", default="Ruta-Astuta/survivors", help="GitHub repo (owner/name)")
    parser.add_argument("--local-dir", default="feedback_inbox", help="Optional directory of local .json/.jsonl/.md feedback files")
    parser.add_argument("--offline", action="store_true", help="Skip GitHub issue fetch and read only --local-dir")
    parser.add_argument("--out", default="docs/reviews/feedback_digest.md", help="Output Markdown LLM review packet")
    parser.add_argument("--out-jsonl", default="", help="Optional canonical NDJSON output path")
    args = parser.parse_args()

    records: list[dict] = []
    if not args.offline:
        records.extend(load_github_issues(args.repo))
    records.extend(load_local_dir(args.local_dir))
    records = deduplicate(records)

    md = render_markdown_digest(records, "" if args.offline else args.repo)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        f.write(md)

    if args.out_jsonl:
        os.makedirs(os.path.dirname(os.path.abspath(args.out_jsonl)), exist_ok=True)
        with open(args.out_jsonl, "w", encoding="utf-8") as f:
            for r in records:
                clean = {k: v for k, v in r.items() if not k.startswith("_")}
                f.write(json.dumps(clean, ensure_ascii=False) + "\n")

    print(f"Compiled {len(records)} feedback record(s) -> {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
