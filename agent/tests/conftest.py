import json
from pathlib import Path

import pytest

AGENT_DIR = Path(__file__).resolve().parent.parent


@pytest.fixture(autouse=True)
def no_real_llm(monkeypatch):
    """Safety net: with no key set, nothing in the suite can reach the Groq API."""
    monkeypatch.delenv("GROQ_API_KEY", raising=False)


@pytest.fixture(scope="session")
def knowledge() -> dict:
    return json.loads((AGENT_DIR / "knowledge.json").read_text(encoding="utf-8"))
