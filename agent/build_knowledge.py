"""Generate knowledge.json from the frontend's portfolio.json.

Run from the agent/ folder:  python build_knowledge.py

portfolio.json is the single source of truth. Only projects with status
"launch" are exported, and only the fields in PROJECT_FIELDS (so internal notes
never reach the agent).
"""
import json
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "frontend" / "src" / "data" / "portfolio.json"
TARGET = HERE / "knowledge.json"

PROJECT_FIELDS = ("id", "name", "kind", "summary", "facts", "gaps", "credit")
SECTIONS = ("profile", "contact", "socials", "skills", "suggestedQuestions")


def _project(project: dict[str, Any]) -> dict[str, Any]:
    return {key: project[key] for key in PROJECT_FIELDS if key in project}


def build(portfolio: dict[str, Any]) -> dict[str, Any]:
    knowledge = {key: portfolio[key] for key in SECTIONS if key in portfolio}
    knowledge["projects"] = [
        _project(p) for p in portfolio.get("projects", []) if p.get("status") == "launch"
    ]
    return knowledge


def main() -> None:
    portfolio = json.loads(SOURCE.read_text(encoding="utf-8"))
    TARGET.write_text(
        json.dumps(build(portfolio), indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Wrote {TARGET}")


if __name__ == "__main__":
    main()
