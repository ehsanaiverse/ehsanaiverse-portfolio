"""knowledge.json is generated from the frontend's portfolio.json, so site and agent can't drift."""
import json
from pathlib import Path

import build_knowledge

AGENT_DIR = Path(__file__).resolve().parent.parent
PORTFOLIO = AGENT_DIR.parent / "frontend" / "src" / "data" / "portfolio.json"


def _portfolio() -> dict:
    return json.loads(PORTFOLIO.read_text(encoding="utf-8"))


def test_only_launch_projects_reach_the_agent():
    data = {
        "projects": [
            {"id": "a", "name": "Alpha", "status": "launch", "facts": []},
            {"id": "b", "name": "Beta", "status": "hold", "facts": []},
            {"id": "c", "name": "Gamma", "status": "excluded", "facts": []},
        ]
    }
    names = [p["name"] for p in build_knowledge.build(data)["projects"]]
    assert names == ["Alpha"]


def test_internal_notes_never_reach_the_agent():
    data = {
        "projects": [
            {"id": "a", "name": "Alpha", "status": "launch", "facts": [], "internalNotes": "secret"}
        ]
    }
    assert "secret" not in json.dumps(build_knowledge.build(data))


def test_committed_knowledge_json_matches_portfolio_json():
    committed = json.loads((AGENT_DIR / "knowledge.json").read_text(encoding="utf-8"))
    assert committed == build_knowledge.build(_portfolio()), (
        "knowledge.json is stale. Run: python build_knowledge.py"
    )
