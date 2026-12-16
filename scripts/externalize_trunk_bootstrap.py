#!/usr/bin/env python3
"""Trunk post-build hook: externalize inline <script type="module"> bootstrapper.

Preserves strict `script-src 'self' 'wasm-unsafe-eval'` CSP (zero `'unsafe-inline'`)
by moving Trunk's inline module initializer in `index.html` into a content-hashed
same-origin `boot.<hash8>.js` file.
"""

from __future__ import annotations

import hashlib
import os
import pathlib
import re
import sys

INLINE_MODULE_RE = re.compile(
    r"<script(?P<attrs>[^>]*\btype=[\"']module[\"'][^>]*)>(?P<body>.*?)</script>",
    re.IGNORECASE | re.DOTALL,
)


def externalize_index_html(dist_dir: pathlib.Path) -> int:
    index_path = dist_dir / "index.html"
    if not index_path.is_file():
        raise FileNotFoundError(f"missing {index_path}")

    html = index_path.read_text(encoding="utf-8")
    replaced = 0

    def repl(match: re.Match[str]) -> str:
        nonlocal replaced
        attrs = match.group("attrs")
        if re.search(r"\bsrc\s*=", attrs, re.IGNORECASE):
            return match.group(0)
        body = match.group("body").strip()
        if not body:
            return match.group(0)
        digest = hashlib.sha256(body.encode("utf-8")).hexdigest()[:8]
        filename = f"boot.{digest}.js"
        (dist_dir / filename).write_text(body + "\n", encoding="utf-8")
        replaced += 1
        return f'<script type="module" src="/{filename}"></script>'

    updated = INLINE_MODULE_RE.sub(repl, html)
    if replaced > 0:
        index_path.write_text(updated, encoding="utf-8")
    return replaced


def main() -> int:
    target = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("TRUNK_STAGING_DIR", "")
    if not target:
        print("usage: externalize_trunk_bootstrap.py <dist_or_staging_dir>", file=sys.stderr)
        return 2
    count = externalize_index_html(pathlib.Path(target))
    print(f"Externalized {count} inline module script(s) in {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
