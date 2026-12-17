#!/usr/bin/env python3
"""Small stdlib check for scripts/generate_sitemap.py outputs and XML validity."""
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts/generate_sitemap.py"


def main() -> int:
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            [sys.executable, str(SCRIPT), "--out-dir", tmp, "--base-url", "https://example.org/survivors", "--lastmod", "2026-12-17"],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        xml = Path(tmp, "sitemap.xml").read_text(encoding="utf-8")
        root = ET.fromstring(xml)
        ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
        urls = root.findall("s:url", ns)
        assert len(urls) == 4, len(urls)
        locs = [u.findtext("s:loc", namespaces=ns) for u in urls]
        assert locs == [
            "https://example.org/survivors/",
            "https://example.org/survivors/?lang=es",
            "https://example.org/survivors/?lang=pt",
            "https://example.org/survivors/?lang=en",
        ], locs
        for url in urls:
            hreflangs = sorted(link.get("hreflang") for link in url.findall("x:link", ns))
            assert hreflangs == ["en", "es", "pt", "x-default"], hreflangs
        robots = Path(tmp, "robots.txt").read_text(encoding="utf-8")
        assert "Sitemap: https://example.org/survivors/sitemap.xml" in robots
        stale = subprocess.run([sys.executable, str(SCRIPT), "--out-dir", tmp, "--base-url", "https://example.org/survivors", "--lastmod", "2026-12-17", "--check"], check=False)
        assert stale.returncode == 0
        stale2 = subprocess.run([sys.executable, str(SCRIPT), "--out-dir", tmp, "--base-url", "https://example.org/survivors", "--lastmod", "2099-01-01", "--check"], check=False)
        assert stale2.returncode == 1
    print("PASS: sitemap.xml/robots.txt generator checks")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
