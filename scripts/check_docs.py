#!/usr/bin/env python3
"""Lightweight docs hygiene gate for Survivors (Python 3 stdlib only).

Usage:
  python3 scripts/check_docs.py              # check the repository docs
  python3 scripts/check_docs.py --self-test  # verify the gate catches regressions
"""

from __future__ import annotations

import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_TEXT_FILES = [
    "README.md",
    "CONTRIBUTING.md",
    "CREDITS.md",
    "THIRD_PARTY_NOTICES.md",
    "PRIVACY.md",
    "CODE_OF_CONDUCT.md",
    "SECURITY.md",
    "LICENSE-MIT",
    "LICENSE-APACHE",
    "CHANGELOG.md",
    "governance/GOVERNANCE.md",
    "governance/NONPROFIT_SETUP.md",
    "governance/DATA_ATTRIBUTION.md",
    "governance/BOUNDARIES_POLICY.md",
    "governance/EVENTS_EDITORIAL_POLICY.md",
    "governance/UPDATE_PROCESS.md",
    "governance/OPEN_SOURCE_RELEASE_CHECKLIST.md",
    "governance/ACCESS_AND_CONTINUITY.md",
    "classroom/print.css",
]

CLASSROOM_FILES = [
    "classroom/es/01-transicion-demografica.md",
    "classroom/es/02-desigualdad-regional.md",
    "classroom/es/03-leer-incertidumbre.md",
    "classroom/pt/01-transicao-demografica.md",
    "classroom/pt/02-desigualdade-regional.md",
    "classroom/pt/03-ler-incerteza.md",
]

ADR_PREFIXES = ["0001-", "0002-", "0003-", "0004-", "0005-"]
RESERVED_ADRS = ["0006-", "0007-"]
ADR_SECTIONS = ["Status", "Context", "Decision", "Consequences"]

CREDITS_STRINGS = [
    "Human Mortality Database",
    "World Population Prospects 2024",
    "LAMBdA",
    "HLTDB",
    "IPUMS International",
    "{censobr}",
    "JonMinton/Lexis_Surface_Difference_Maps",
    "cimentadaj/lexis_plot",
    "10.31235/osf.io/hxy7d",
    "BugBunny/APCplot",
    "10.31235/osf.io/a3gtd",
    "10.31235/osf.io/yfq5j",
    "Galesic",
    "Piepenbrock",
    "FlowingData",
    "CC BY-SA 4.0",
    "CC BY 4.0",
]

DATA_ATTR_STRINGS = [
    "UN WPP 2024",
    "HMD & STMF",
    "CC BY 4.0",
    "LAMBdA",
    "HLTDB",
    "IPUMS International",
    "{censobr}",
    "Natural Earth",
    "Public Domain",
    "Wikidata & Wikipedia",
    "CC BY-SA 4.0",
    "ACLED",
    "EM-DAT",
    "Never redistribute",
]

EVENTS_POLICY_STRINGS = [
    "ShockAnnotation",
    "HistoricalHighlight",
    "data/curation/events_approved.csv",
    "status = approved",
    "snapshot_sha256",
    "events/{iso2}.{hash8}.json",
    "CC BY-SA 4.0",
    "paywall",
    "dual review",
    "no filler",
    "3 business days",
    "7 calendar days",
    "GDELT",
    "whats_new.json",
    "verify-pack",
    "health",
    "demography",
    "disaster",
    "conflict",
    "policy",
    "economy",
    "science",
]

THIRD_PARTY_STRINGS = [
    "MIT OR Apache-2.0",
    "@playwright/test",
    "Apache-2.0",
    "@axe-core/playwright",
    "MPL-2.0",
    "gifenc",
    "pngjs",
    "Motion",
    "Cult UI",
    "Ola",
    "anime.js",
    "CREDITS.md",
    "governance/DATA_ATTRIBUTION.md",
]

SUPERSEDED_KNOWN = [
    "docs/specs/2026-12-15-survivors-design.md",
    "docs/reviews/2026-12-15-propuesta-revisora-es.md",
    "docs/reviews/2026-12-16-historical-highlights-proposal-superseded.md",
]

FORBIDDEN_COUNTERFACTUAL = re.compile(
    r"habr[ií]a(?:n)?\s+sobrevivido|teri?a(?:m)?\s+sobrevivido", re.IGNORECASE
)
STABLE_ROUTE = re.compile(r"\{lang\}/|/es/|/pt/")
TIMING_CUE = re.compile(r"\b\d{1,2}(?:\s*[–-]\s*\d{1,2})?\s*(?:min\b|minutos?\b)")


def run_checks(root: Path) -> list[str]:
    errors: list[str] = []
    texts: dict[str, str] = {}

    def rel(path: Path) -> str:
        return str(path.relative_to(root))

    def load(rel_path: str) -> str | None:
        if rel_path in texts:
            return texts[rel_path]
        path = root / rel_path
        if not path.is_file():
            errors.append(f"missing required file: {rel_path}")
            return None
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as exc:
            errors.append(f"unreadable file {rel_path}: {exc}")
            return None
        if not text.strip():
            errors.append(f"empty file: {rel_path}")
            return None
        texts[rel_path] = text
        return text

    def require_strings(rel_path: str, needles: list[str]) -> None:
        text = load(rel_path)
        if text is None:
            return
        folded = text.casefold()
        for needle in needles:
            if needle.casefold() not in folded:
                errors.append(f"{rel_path}: missing required text {needle!r}")

    # 1. Required community / governance / classroom files exist and are non-empty.
    for rel_path in REQUIRED_TEXT_FILES + CLASSROOM_FILES:
        load(rel_path)

    whats_new_path = root / "data/releases/whats_new.json"
    whats_new_text = load("data/releases/whats_new.json")
    if whats_new_text is not None:
        try:
            parsed = json.loads(whats_new_text)
            if not isinstance(parsed, dict) or not isinstance(parsed.get("entries"), list) or not parsed["entries"]:
                errors.append("data/releases/whats_new.json: expected object with non-empty 'entries' list")
        except json.JSONDecodeError as exc:
            errors.append(f"data/releases/whats_new.json: invalid JSON ({exc})")
    elif not whats_new_path.is_file():
        pass  # already recorded as missing

    # 2. Attribution strings in CREDITS.md / governance/DATA_ATTRIBUTION.md.
    require_strings("CREDITS.md", CREDITS_STRINGS)
    require_strings("governance/DATA_ATTRIBUTION.md", DATA_ATTR_STRINGS)

    # 3. Governance, ADR and third-party notices content.
    require_strings("governance/EVENTS_EDITORIAL_POLICY.md", EVENTS_POLICY_STRINGS)
    require_strings("THIRD_PARTY_NOTICES.md", THIRD_PARTY_STRINGS)

    # 4. Superseded docs carry a blockquote banner near the top.
    def has_superseded_banner(text: str) -> bool:
        top = [line for line in text.splitlines() if line.strip()][:4]
        return any(line.lstrip().startswith(">") and "superseded" in line.casefold() for line in top)

    for rel_path in SUPERSEDED_KNOWN:
        text = load(rel_path)
        if text is None:
            continue
        if not has_superseded_banner(text):
            errors.append(f"superseded doc missing top banner: {rel_path}")

    for folder in ("docs/specs", "docs/reviews", "docs/plans"):
        directory = root / folder
        if not directory.is_dir():
            continue
        for path in sorted(directory.glob("*.md")):
            text = path.read_text(encoding="utf-8", errors="replace")
            non_empty = [line for line in text.splitlines() if line.strip()]
            head = "\n".join(non_empty[:12])
            if "superseded" in path.name.casefold() or re.search(
                r"status:[*\s]*superseded", head, re.IGNORECASE
            ):
                if not has_superseded_banner(text):
                    message = f"superseded doc missing top banner: {rel(path)}"
                    if message not in errors:
                        errors.append(message)

    # 5. Classroom kit: stable routes, projector mode, 21+ / timing / language cues, no counterfactuals.
    for rel_path in CLASSROOM_FILES:
        text = texts.get(rel_path)
        if text is None:
            continue
        if not STABLE_ROUTE.search(text):
            errors.append(f"{rel_path}: missing stable route reference (e.g. /es/ or {{lang}}/)")
        if "theme=projector" not in text:
            errors.append(f"{rel_path}: missing projector mode reference (?theme=projector)")
        if "21" not in text:
            errors.append(f"{rel_path}: missing 21+ notables rule mention")
        if not TIMING_CUE.search(text):
            errors.append(f"{rel_path}: missing timing cues")
        if rel_path.startswith("classroom/es/") and "Preguntas" not in text:
            errors.append(f"{rel_path}: missing Spanish discussion questions section ('Preguntas')")
        if rel_path.startswith("classroom/pt/") and "Perguntas" not in text:
            errors.append(f"{rel_path}: missing Portuguese discussion questions section ('Perguntas')")
        if FORBIDDEN_COUNTERFACTUAL.search(text):
            errors.append(f"{rel_path}: forbidden counterfactual phrasing")
        lowered = text.casefold()
        if "duelo" not in lowered and "luto" not in lowered:
            errors.append(f"{rel_path}: missing grief note")

    print_css = texts.get("classroom/print.css")
    if print_css is not None:
        for needle in ("@page", "@media print"):
            if needle not in print_css:
                errors.append(f"classroom/print.css: missing {needle}")

    # 6. ADRs 0001-0005 exist with required sections; 0006/0007 are not faked.
    adr_dir = root / "docs/adr"
    if not adr_dir.is_dir():
        errors.append("missing directory: docs/adr")
    else:
        adr_names = sorted(p.name for p in adr_dir.glob("*.md"))
        for prefix in ADR_PREFIXES:
            matches = [name for name in adr_names if name.startswith(prefix)]
            if len(matches) != 1:
                errors.append(
                    f"docs/adr: expected exactly one ADR starting with {prefix} (found {len(matches)})"
                )
                continue
            adr_text = (adr_dir / matches[0]).read_text(encoding="utf-8", errors="replace")
            if len(adr_text.strip()) < 200:
                errors.append(f"docs/adr/{matches[0]}: ADR is too short")
            for section in ADR_SECTIONS:
                if not re.search(
                    rf"^#+\s*{section}\b|\*\*{section}:?\*\*",
                    adr_text,
                    re.MULTILINE | re.IGNORECASE,
                ):
                    errors.append(f"docs/adr/{matches[0]}: missing section {section!r}")

        science_gate = root / "docs/validation/science_gate.md"
        gate_pending = False
        if science_gate.is_file():
            sg = science_gate.read_text(encoding="utf-8", errors="replace").casefold()
            gate_pending = ("intentionally not created" in sg) or (
                "open todos" in sg and "not decided" in sg
            )
        for prefix in RESERVED_ADRS:
            reserved = [name for name in adr_names if name.startswith(prefix)]
            if not reserved:
                continue
            if gate_pending:
                errors.append(
                    "docs/adr: ADR 0006/0007 are reserved for Gate S while science_gate.md is pending: "
                    + ", ".join(reserved)
                )
            else:
                for name in reserved:
                    adr_text = (adr_dir / name).read_text(encoding="utf-8", errors="replace")
                    for section in ADR_SECTIONS:
                        if not re.search(
                            rf"^#+\s*{section}\b|\*\*{section}:?\*\*",
                            adr_text,
                            re.MULTILINE | re.IGNORECASE,
                        ):
                            errors.append(f"docs/adr/{name}: missing section {section!r}")

    return errors


def self_test() -> int:
    failures: list[str] = []
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for folder in ("governance", "docs", "classroom", "data/releases"):
            shutil.copytree(ROOT / folder, tmp / folder)
        for name in (
            "README.md",
            "CONTRIBUTING.md",
            "CREDITS.md",
            "THIRD_PARTY_NOTICES.md",
            "PRIVACY.md",
            "CODE_OF_CONDUCT.md",
            "SECURITY.md",
            "LICENSE-MIT",
            "LICENSE-APACHE",
            "CHANGELOG.md",
        ):
            shutil.copy2(ROOT / name, tmp / name)

        baseline = run_checks(tmp)
        if baseline:
            failures.append(f"baseline repo copy should pass, got: {baseline[:3]}")

        lesson = tmp / "classroom/es/01-transicion-demografica.md"
        original = lesson.read_text(encoding="utf-8")
        lesson.write_text(original + "\nUn ejemplo de habría sobrevivido.\n", encoding="utf-8")
        if not any("counterfactual" in e for e in run_checks(tmp)):
            failures.append("forbidden counterfactual phrasing was not detected")
        lesson.write_text(original, encoding="utf-8")

        fake_adr = tmp / "docs/adr/0007-pack-format.md"
        fake_adr.write_text(
            "# ADR 0007\n\n## Status\nAccepted\n\n## Context\nx\n\n## Decision\ny\n\n## Consequences\nz\n",
            encoding="utf-8",
        )
        sg_path = tmp / "docs/validation/science_gate.md"
        sg_original = sg_path.read_text(encoding="utf-8")
        sg_path.write_text(sg_original + "\nopen TODOs; not decided\n", encoding="utf-8")
        if not any("reserved for Gate S" in e for e in run_checks(tmp)):
            failures.append("reserved ADR 0007 was not rejected while Gate S is pending")
        fake_adr.unlink()
        sg_path.write_text(sg_original, encoding="utf-8")

        print_css = tmp / "classroom/print.css"
        original_css = print_css.read_text(encoding="utf-8")
        print_css.unlink()
        if not any("classroom/print.css" in e and "missing required file" in e for e in run_checks(tmp)):
            failures.append("missing print.css was not detected")
        print_css.write_text(original_css, encoding="utf-8")

        credits = tmp / "CREDITS.md"
        original_credits = credits.read_text(encoding="utf-8")
        credits.write_text(original_credits.replace("Human Mortality Database", "HMD"), encoding="utf-8")
        if not any("CREDITS.md" in e and "Human Mortality Database" in e for e in run_checks(tmp)):
            failures.append("missing attribution string was not detected")
        credits.write_text(original_credits, encoding="utf-8")

        spec = tmp / "docs/specs/2026-12-15-survivors-design.md"
        original_spec = spec.read_text(encoding="utf-8")
        spec.write_text(
            "\n".join(line for line in original_spec.splitlines() if "SUPERSEDED" not in line),
            encoding="utf-8",
        )
        if not any("superseded doc missing top banner" in e for e in run_checks(tmp)):
            failures.append("missing superseded banner was not detected")

    if failures:
        print("check_docs.py self-test: FAIL", file=sys.stderr)
        for failure in failures:
            print(f"  - {failure}", file=sys.stderr)
        return 1
    print("check_docs.py self-test: PASS (5 regression probes)")
    return 0


def main(argv: list[str]) -> int:
    if "--self-test" in argv:
        return self_test()
    errors = run_checks(ROOT)
    if errors:
        print(f"docs hygiene gate: FAIL ({len(errors)} issue(s))", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1
    print(
        "docs hygiene gate: PASS "
        f"({len(REQUIRED_TEXT_FILES)} core files, {len(CLASSROOM_FILES)} lesson plans, "
        f"{len(ADR_PREFIXES)} ADRs)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
