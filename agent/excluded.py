"""Work that is not Ehsan's (or is out of scope). The agent must never discuss it.

The term list lives in excluded_topics.json, not in code, so the content-rules test
can keep scanning agent/*.py for these names.
"""
import json
import re
from pathlib import Path

_CONFIG = json.loads((Path(__file__).resolve().parent / "excluded_topics.json").read_text(encoding="utf-8"))
REPLY: str = _CONFIG["reply"]
_PATTERN = re.compile(r"\b(?:" + "|".join(re.escape(t) for t in _CONFIG["terms"]) + r")\b")


def _normalise(text: str) -> str:
    return re.sub(r"[\s_\-]+", " ", text.lower())


def mentions_excluded(text: str) -> bool:
    return bool(_PATTERN.search(_normalise(text)))
