"""Runtime grounding check: reject answers with numbers or names not found in knowledge.json.

This is a heuristic safety net, not a proof. It catches invented figures and
invented proper names (clients, projects). It cannot catch an invented
lowercase claim, so the system prompt also restricts the model to the knowledge.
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
    excluded = mentions_excluded(answer)

    if bad_numbers or bad_names or excluded:
        parts = [f"numbers not in knowledge: {', '.join(bad_numbers)}"] if bad_numbers else []
        if bad_names:
            parts.append(f"names not in knowledge: {', '.join(bad_names)}")
        if excluded:
            parts.append("mentions excluded work")
        reason = "; ".join(parts)
        logger.info("Evaluator rejected answer: %s", reason)
        return False, reason
    return True, ""

