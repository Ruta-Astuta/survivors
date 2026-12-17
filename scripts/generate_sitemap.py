#!/usr/bin/env python3
"""Generates prototype/sitemap.xml + robots.txt with ES/PT/EN hreflang alternates (stdlib only)."""
import argparse
import datetime
import xml.etree.ElementTree as ET
from pathlib import Path

LANGS = ["es", "pt", "en"]
SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
XHTML_NS = "http://www.w3.org/1999/xhtml"


def build_sitemap(base_url: str, lastmod: str) -> str:
    base = base_url.rstrip("/") + "/"
    urls = [base] + [f"{base}?lang={lang}" for lang in LANGS]
    ET.register_namespace("", SITEMAP_NS)
    ET.register_namespace("xhtml", XHTML_NS)
    urlset = ET.Element(f"{{{SITEMAP_NS}}}urlset")
    for loc in urls:
        url = ET.SubElement(urlset, f"{{{SITEMAP_NS}}}url")
        ET.SubElement(url, f"{{{SITEMAP_NS}}}loc").text = loc
        ET.SubElement(url, f"{{{SITEMAP_NS}}}lastmod").text = lastmod
        ET.SubElement(url, f"{{{XHTML_NS}}}link", {
            "rel": "alternate", "hreflang": "x-default", "href": base,
        })
        for lang in LANGS:
            ET.SubElement(url, f"{{{XHTML_NS}}}link", {
                "rel": "alternate", "hreflang": lang, "href": f"{base}?lang={lang}",
            })
    ET.indent(urlset, space="  ")
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(urlset, encoding="unicode") + "\n"


def build_robots(base_url: str) -> str:
    base = base_url.rstrip("/") + "/"
    return f"User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="https://ruta-astuta.github.io/survivors/")
    parser.add_argument("--out-dir", default=str(Path(__file__).resolve().parent.parent / "prototype"))
    parser.add_argument("--lastmod", default=datetime.date.today().isoformat())
    parser.add_argument("--check", action="store_true", help="fail if files differ without writing")
    args = parser.parse_args()
    out = Path(args.out_dir)
    files = {
        out / "sitemap.xml": build_sitemap(args.base_url, args.lastmod),
        out / "robots.txt": build_robots(args.base_url),
    }
    if args.check:
        stale = [str(p) for p, text in files.items() if not p.exists() or p.read_text(encoding="utf-8") != text]
        if stale:
            print("stale generated files: " + ", ".join(stale))
            return 1
        print("sitemap.xml and robots.txt are up to date")
        return 0
    for path, text in files.items():
        path.write_text(text, encoding="utf-8")
    print(f"Wrote {out / 'sitemap.xml'} and {out / 'robots.txt'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
