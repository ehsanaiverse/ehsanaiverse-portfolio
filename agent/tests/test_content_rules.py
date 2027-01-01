"""Excluded work must never appear in site content, knowledge, or agent code."""
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent.parent
EXCLUDED = ["agriswarm", "uoh ai connect", "uoh", "ml series", "engine x"]
SCANNED_SUFFIXES = {".json", ".js", ".jsx", ".html", ".md", ".py", ".css", ".svg"}


def _scannable_files() -> list[Path]:
    roots = [ROOT / "frontend" / "src", ROOT / "frontend" / "public", ROOT / "frontend" / "index.html"]
    files = [ROOT / "agent" / "knowledge.json"]
    files += [p for p in (ROOT / "agent").glob("*.py")]
    for root in roots:
        files += [root] if root.is_file() else [p for p in root.rglob("*") if p.is_file()]
    return [p for p in files if p.suffix in SCANNED_SUFFIXES and p.exists()]


def test_scanner_covers_the_content_files():
    names = {p.name for p in _scannable_files()}
    assert {"knowledge.json", "portfolio.json", "agent.py"} <= names


@pytest.mark.parametrize("path", _scannable_files(), ids=lambda p: str(p.relative_to(ROOT)))
def test_excluded_work_not_in_file(path):
    text = path.read_text(encoding="utf-8", errors="ignore").lower()
    # Embedded images are base64, not content: random letter runs in the
    # encoding (e.g. "uoh") are not mentions of excluded work.
    text = re.sub(r"data:image/[^;]+;base64,[a-z0-9+/=\s]+", "", text)
    hits = [term for term in EXCLUDED if term in text]
    assert not hits, f"{path.relative_to(ROOT)} mentions excluded work: {hits}"
