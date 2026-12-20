"""Answer questions about Ehsan using only knowledge.json.

Flow: ask the LLM (Groq) -> evaluator checks the answer -> otherwise a keyword
fallback built straight from the knowledge. The fallback never calls the network.
"""
import json
import logging
import os
import re
from collections.abc import Callable
from typing import Any

from evaluator import evaluate

logger = logging.getLogger(__name__)

LLM = Callable[[str, str], str]  # (system_prompt, question) -> answer

MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")
LLM_TIMEOUT_SECONDS = 8.0  # fail fast so the keyword fallback answers quickly

STOPWORDS = {
    "a", "about", "an", "and", "any", "are", "can", "do", "does", "for", "has", "have", "he",
    "him", "his", "how", "i", "in", "is", "it", "me", "of", "on", "or", "tell", "the", "to",
    "what", "which", "who", "why", "with", "you", "your", "ehsan",
}
SYNONYMS = {"agent": "langgraph", "rag": "retrieval", "production": "live", "shipped": "live"}
MAX_TIED_DOCS = 3


class LLMUnavailable(Exception):
    """The language model could not produce an answer."""


def model_options(model: str) -> dict[str, Any]:
    """Extra request options. gpt-oss reasons first: keep it short and return only the answer."""
    if model.startswith("openai/gpt-oss"):
        return {"reasoning_effort": "low", "include_reasoning": False}
    return {}


def groq_llm(system: str, question: str) -> str:
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise LLMUnavailable("GROQ_API_KEY is not set")
    try:
        from groq import Groq

        client = Groq(api_key=api_key, timeout=LLM_TIMEOUT_SECONDS, max_retries=0)
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": question},
            ],
            temperature=0.2,
            max_tokens=400,
            **model_options(MODEL),
        )
    except Exception as exc:  # network, auth, rate limit, bad model: all mean "use the fallback"
        raise LLMUnavailable(f"{type(exc).__name__}: {exc}") from exc
    return response.choices[0].message.content or ""


def build_system_prompt(knowledge: dict[str, Any]) -> str:
    email = knowledge["contact"]["email"]
    return (
        "You answer questions on Ehsan Ullah's portfolio site. Use ONLY the knowledge below. "
        "Never invent numbers, clients, projects, ratings or results. If the knowledge does not "
        f"contain the answer, say you don't know and suggest emailing {email}. "
        "Answer in the third person, in under 120 words.\n\n"
        f"KNOWLEDGE:\n{json.dumps(knowledge, ensure_ascii=False)}"
    )


# ---- keyword fallback -------------------------------------------------------

def _tokens(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return {w[:-1] if len(w) > 3 and w.endswith("s") else w for w in words}


def _documents(knowledge: dict[str, Any]) -> list[tuple[str, set[str], set[str], str]]:
    """Each doc: (topic, name tokens, keyword tokens, answer text)."""
    profile, email = knowledge["profile"], knowledge["contact"]["email"]
    docs: list[tuple[str, set[str], set[str], str]] = []

    for p in knowledge["projects"]:
        text = f"{p['name']}: {p.get('summary', '')} " + "; ".join(p.get("facts", [])) + "."
        if p.get("gaps"):
            text += " Honest gaps: " + "; ".join(p["gaps"]) + "."
        docs.append((p["name"], _tokens(p["name"]), _tokens(text) | {"project", "built"}, text))

    handles = ", ".join(f"{s['platform']} {s['handle']}" for s in knowledge["socials"])
    skills = knowledge["skills"]
    extras = [
        (
            "Availability",
            "freelance hire hiring available availability remote services offer work help",
            f"{profile['availability']} Services: {', '.join(profile['services'])}. Contact: {email}",
        ),
        (
            "Contact",
            "contact email reach social github linkedin instagram discord hugging face message",
            f"You can reach Ehsan at {email}. Social handles: {handles}.",
        ),
        (
            "Skills",
            "skill stack technology tech language tool",
            f"Core skills: {', '.join(skills['core'])}. Supporting: {', '.join(skills['supporting'])}.",
        ),
        (
            "About",
            "who about education study degree university background engineer",
            f"{profile['name']}: {profile['about']} {profile['education']}",
        ),
        (
            "Approach",
            "failure safety safe error guardrail reliable handle fail",
            "How Ehsan handles agent failures and safety: " + "; ".join(profile["approach"]) + ".",
        ),
    ]
    for topic, keywords, text in extras:
        docs.append((topic, set(), _tokens(keywords) | _tokens(text), text))
    return docs


def _question_tokens(question: str) -> set[str]:
    tokens = _tokens(question) - STOPWORDS
    return tokens | {SYNONYMS[t] for t in tokens if t in SYNONYMS}


def keyword_fallback(question: str, knowledge: dict[str, Any]) -> tuple[str, str]:
    """Return (answer, matched topics). Topics is empty when nothing matched."""
    wanted = _question_tokens(question)
    scored = [
        (3 * len(wanted & names) + len(wanted & words), topic, text)
        for topic, names, words, text in _documents(knowledge)
    ]
    best = max((s for s, _, _ in scored), default=0)
    if best == 0:
        email = knowledge["contact"]["email"]
        return (
            "I don't know that from the information on this portfolio. "
            f"You can ask Ehsan directly at {email}.",
            "",
        )
    top = [(topic, text) for s, topic, text in scored if s == best][:MAX_TIED_DOCS]
    return "\n".join(text for _, text in top), ", ".join(topic for topic, _ in top)


# ---- main entry -------------------------------------------------------------

def answer_question(
    question: str, knowledge: dict[str, Any], llm: LLM | None = None
) -> dict[str, Any]:
    llm = llm or groq_llm
    steps = ["Read the question", "Asked the language model, limited to Ehsan's knowledge base"]

    try:
        draft = llm(build_system_prompt(knowledge), question)
    except Exception as exc:
        logger.warning("LLM call failed, using keyword fallback: %s: %s", type(exc).__name__, exc)
        steps.append("Language model unavailable: using keyword fallback")
    else:
        accepted, _reason = evaluate(draft, knowledge)  # reason is never shown: it quotes the draft
        if accepted:
            steps.append("Evaluator checked numbers and names against the knowledge base: passed")
            return {"answer": draft.strip(), "steps": steps}
        steps.append("Evaluator rejected the answer (unsupported numbers or names): using keyword fallback")

    answer, topics = keyword_fallback(question, knowledge)
    steps.append(f"Keyword fallback matched: {topics}" if topics else "Keyword fallback found no match")
    return {"answer": answer, "steps": steps}
