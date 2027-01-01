"""Runtime grounding check on every LLM answer, against knowledge.json.

Rejects numbers and names that are not in the knowledge, and a tool or skill attached to a
project whose own notes do not name it (for example FAISS "in his projects" when only the
general skills list has it).

This is a heuristic safety net, not a proof. It only knows the terms in `skills`, TECH_EXTRA
and CONCEPTS, so a new tool added to a project's facts must also be added there (a test checks
this). It cannot catch an invented lowercase claim, so the system prompt also restricts the
model to the knowledge.
"""
import logging
import re
from typing import Any

from excluded import mentions_excluded

logger = logging.getLogger(__name__)

NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
WORD = re.compile(r"[A-Za-z][A-Za-z0-9]*")
LIST_MARKER = re.compile(r"^\s*(?:[-*\u2022]|\d+[.)])\s+")
SENTENCE_BREAK = re.compile(r"(?<=[.!?:;])\s+|\s+[\u2014\u2013]\s+")
# Common technical words that are fine to write capitalised even if the knowledge lacks them.
COMMON_TERMS = {
    "ai", "api", "ml", "json", "llm", "nlp", "ci", "cd", "ui", "sql", "http", "url",
    "rag", "retrieval", "augmented", "generation", "language", "model",
}


def _strings(value: Any) -> list[str]:
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [s for v in value.values() for s in _strings(v)]
    if isinstance(value, list):
        return [s for v in value for s in _strings(v)]
    return []


def _knowledge_text(knowledge: dict[str, Any]) -> str:
    return " ".join(_strings(knowledge))


def _sentences(answer: str) -> list[str]:
    lines = (LIST_MARKER.sub("", line) for line in answer.splitlines())
    return [s for line in lines for s in SENTENCE_BREAK.split(line.strip()) if s]


def _is_known(word: str, known_words: set[str]) -> bool:
    lower = word.lower()
    stem = lower[:-1] if lower.endswith("s") else lower  # RAGs, LLMs, APIs
    return bool({lower, stem} & (known_words | COMMON_TERMS))


def _is_name_like(word: str, sentence_initial: bool) -> bool:
    if len(word) < 2:
        return False
    has_inner_capital = any(c.isupper() for c in word[1:])
    return has_inner_capital or (word[0].isupper() and not sentence_initial)


def _names(answer: str) -> list[str]:
    found: list[str] = []
    for sentence in _sentences(answer):
        for index, match in enumerate(WORD.finditer(sentence)):
            if _is_name_like(match.group(), sentence_initial=index == 0):
                found.append(match.group())
    return found


# ---- project claims: a tool or skill may only be attached to a project that names it ----

# Tools named in project notes that are not listed under `skills`.
TECH_EXTRA = ("SQLite", "Render", "CI", "LinkedIn", "Instagram", "WhatsApp", "HMAC")
# Ideas that are written many ways. Each one is a single term for the project check.
CONCEPTS = {
    "multi-agent": (
        r"multi-?agent|(?:multiple|several|many)\s+(?:ai\s+)?agents"
        r"|agents?\s+(?:coordinat|collaborat|orchestrat|work(?:ing)?\s+together)"
        r"|(?:coordinat|collaborat|orchestrat)\w*\s+(?:\w+\s+){0,2}agents"
    ),
    "retrieval": r"\brags?\b|retriev\w*",
    "tool calling": r"tool[- ]calling|calls?\s+tools",
    "vector store": r"vector\s+(?:stores?|databases?|db|search)|embeddings?",
}
SKILL_AS_CONCEPT = {"rag": "retrieval", "multi-agent systems": "multi-agent", "tool calling": "tool calling"}
SHORT_NAME_SUFFIX = re.compile(r"\s+(?:AI|Rx)$")
PRONOUN = re.compile(r"\b(?:it|its|this|that|the\s+(?:project|product))\b", re.I)
PROJECT_WORD = re.compile(r"\b(?:projects?|case\s+stud(?:y|ies))\b", re.I)
SPLIT_SENTENCES = re.compile(r"(?<=[.!?])\s+")
HYPHENS = str.maketrans({"\u2010": "-", "\u2011": "-", "\u2212": "-"})


def _literal(term: str) -> re.Pattern[str]:
    camel_case = any(c.isupper() for c in term[1:]) and not term.isupper()
    return re.compile(rf"(?<!\w){re.escape(term)}(?!\w)", re.I if camel_case else 0)


def _patterns(knowledge: dict[str, Any]) -> dict[str, re.Pattern[str]]:
    patterns = {name: re.compile(regex, re.I) for name, regex in CONCEPTS.items()}
    skills = knowledge.get("skills", {})
    for term in [*skills.get("core", []), *skills.get("supporting", []), *TECH_EXTRA]:
        if term.lower() not in SKILL_AS_CONCEPT:
            patterns[term] = _literal(term)
    return patterns


def terms_in(text: str, knowledge: dict[str, Any]) -> set[str]:
    """The tech terms (skills, tools, ideas such as multi-agent) that `text` mentions."""
    plain = text.translate(HYPHENS)
    return {name for name, pattern in _patterns(knowledge).items() if pattern.search(plain)}


def _aliases(name: str) -> set[str]:
    return {name, SHORT_NAME_SUFFIX.sub("", name), *(w for w in name.split() if "-" in w)}


def _projects(knowledge: dict[str, Any]) -> list[dict[str, Any]]:
    projects = []
    for project in knowledge.get("projects", []):
        notes = " ".join(_strings({k: v for k, v in project.items() if k not in ("id", "kind")}))
        alias_regex = "|".join(re.escape(a) for a in sorted(_aliases(project["name"]), key=len, reverse=True))
        projects.append(
            {
                "name": project["name"],
                "mention": re.compile(rf"(?<!\w)(?:{alias_regex})(?!\w)", re.I),
                "allowed": terms_in(notes, knowledge),
            }
        )
    return projects


def _events(unit: str, projects: list[dict[str, Any]], patterns: dict[str, re.Pattern[str]]) -> list[tuple]:
    """Project mentions and tech terms in the order they appear. A longer name wins an overlap."""
    events: list[tuple] = []
    for index, project in enumerate(projects):
        taken_until = -1
        for match in project["mention"].finditer(unit):
            if match.start() >= taken_until:
                events.append((match.start(), "project", index))
                taken_until = match.end()
    for name, pattern in patterns.items():
        events.extend((m.start(), "term", name) for m in pattern.finditer(unit))
    return sorted(events)


def _groups(events: list[tuple]) -> list[tuple[list[int], list[str]]]:
    """Group each run of project names with the terms that follow it.

    "A and B use X" gives one group ([A, B], [X]). Terms before the first project
    ("X powers A and B") join the first group.
    """
    groups: list[tuple[list[int], list[str]]] = []
    pending: list[str] = []
    after_project = False
    for _, kind, value in events:
        if kind == "project":
            if groups and after_project:
                groups[-1][0].append(value)
            else:
                groups.append(([value], pending))
                pending = []
            after_project = True
        else:
            (groups[-1][1] if groups else pending).append(value)
            after_project = False
    return groups


def _project_claims(answer: str, knowledge: dict[str, Any]) -> list[str]:
    """Return "<project> + <term>" for every term attached to a project whose notes do not name it."""
    projects = _projects(knowledge)
    if not projects:
        return []
    patterns = _patterns(knowledge)
    allowed_anywhere = set().union(*(p["allowed"] for p in projects))
    claims: list[str] = []
    previous: list[int] = []  # the last project(s) named, for "it" and "its"

    lines = (LIST_MARKER.sub("", line) for line in answer.translate(HYPHENS).splitlines())
    for unit in (u for line in lines for u in SPLIT_SENTENCES.split(line.strip()) if u):
        groups = _groups(_events(unit, projects, patterns))
        if groups:
            for members, terms in groups:
                claims += [
                    f"{projects[i]['name']} + {t}" for t in dict.fromkeys(terms) for i in members if t not in projects[i]["allowed"]
                ]
            previous = groups[-1][0]
            continue
        terms = [t for t in dict.fromkeys(t for _, k, t in _events(unit, projects, patterns) if k == "term")]
        if previous and PRONOUN.search(unit):
            claims += [f"{projects[i]['name']} + {t}" for t in terms for i in previous if t not in projects[i]["allowed"]]
        elif PROJECT_WORD.search(unit):
            claims += [f"any project + {t}" for t in terms if t not in allowed_anywhere]
    return list(dict.fromkeys(claims))


def evaluate(answer: str, knowledge: dict[str, Any]) -> tuple[bool, str]:
    """Return (accepted, reason). reason is empty when accepted."""
    if not answer.strip():
        return False, "empty answer"

    text = _knowledge_text(knowledge)
    known_numbers = set(NUMBER.findall(text))
    known_words = {w.lower() for w in WORD.findall(text)}

    body = "\n".join(LIST_MARKER.sub("", line) for line in answer.splitlines())
    bad_numbers = sorted({n for n in NUMBER.findall(body) if n not in known_numbers})
    bad_names = sorted({n for n in _names(answer) if not _is_known(n, known_words)})
    bad_claims = _project_claims(answer, knowledge)
    excluded = mentions_excluded(answer)

    if bad_numbers or bad_names or bad_claims or excluded:
        parts = [f"numbers not in knowledge: {', '.join(bad_numbers)}"] if bad_numbers else []
        if bad_names:
            parts.append(f"names not in knowledge: {', '.join(bad_names)}")
        if bad_claims:
            parts.append(f"project claims not in the project's notes: {', '.join(bad_claims)}")
        if excluded:
            parts.append("mentions excluded work")
        reason = "; ".join(parts)
        logger.info("Evaluator rejected answer: %s", reason)
        return False, reason
    return True, ""

