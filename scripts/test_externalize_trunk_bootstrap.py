#!/usr/bin/env python3
"""Unit test for scripts/externalize_trunk_bootstrap.py."""

import pathlib
import tempfile

from externalize_trunk_bootstrap import externalize_index_html


def test_externalizes_inline_module_script_and_preserves_src_scripts() -> None:
    with tempfile.TemporaryDirectory() as td:
        dist = pathlib.Path(td)
        html = (
            '<!doctype html><html><head>'
            '<script type="module" src="/existing.js"></script>'
            '<script type="module">import init from "/survivors-web.js"; init();</script>'
            "</head><body></body></html>"
        )
        (dist / "index.html").write_text(html, encoding="utf-8")
        count = externalize_index_html(dist)
        assert count == 1, f"expected 1 externalized script, got {count}"
        out_html = (dist / "index.html").read_text(encoding="utf-8")
        assert 'src="/existing.js"' in out_html
        assert "import init" not in out_html
        boots = list(dist.glob("boot.*.js"))
        assert len(boots) == 1
        assert 'src="/' + boots[0].name + '"' in out_html
        assert "import init" in boots[0].read_text(encoding="utf-8")
    print("PASS: externalize_trunk_bootstrap.py extracted inline module script cleanly.")


if __name__ == "__main__":
    test_externalizes_inline_module_script_and_preserves_src_scripts()
