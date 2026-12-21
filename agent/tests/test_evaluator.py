"""The evaluator rejects answers containing numbers or names that are not in knowledge.json."""
import json
import logging
from pathlib import Path

import pytest

from evaluator import evaluate

KNOWLEDGE = json.loads((Path(__file__).resolve().parent.parent / "knowledge.json").read_text(encoding="utf-8"))


def test_accepts_answer_built_from_knowledge():
    ok, _ = evaluate(
        "CareerCopilot AI is live on Render, built around LangGraph workflows.", KNOWLEDGE
    )
    assert ok


def test_accepts_numbers_that_exist_in_knowledge():
    ok, _ = evaluate("DawaCheck Rx was built by a team of 3 on 5 Dec 2026.", KNOWLEDGE)
    assert ok


def test_rejects_invented_number():
    ok, reason = evaluate("CareerCopilot AI serves 10,000 users with a 4.8 rating.", KNOWLEDGE)
    assert not ok
    assert "10,000" in reason


def test_rejects_invented_client_name():
    ok, reason = evaluate("Ehsan built a chatbot for Acme Corp last year.", KNOWLEDGE)
    assert not ok
    assert "Acme" in reason


def test_rejects_invented_camelcase_project():
    ok, reason = evaluate("He also shipped ShopBot, a retail assistant.", KNOWLEDGE)
    assert not ok
    assert "ShopBot" in reason


@pytest.mark.parametrize("name", ["AgriSwarm AI", "UOH AI Connect"])
def test_rejects_excluded_projects(name):
    ok, _ = evaluate(f"Ehsan built {name} for farmers.", KNOWLEDGE)
    assert not ok


def test_ignores_list_numbering_and_sentence_starts():
    ok, _ = evaluate("Yes.\n1. CareerCopilot AI\n2. Social Media Auto-Poster", KNOWLEDGE)
    assert ok


def test_rejects_empty_answer():
    ok, _ = evaluate("   ", KNOWLEDGE)
    assert not ok


@pytest.mark.parametrize(
    "answer",
    [
        "Yes. Ehsan has built RAG systems: CareerCopilot AI includes retrieval inside its LangGraph workflows.",
        "Yes, he works with Retrieval-Augmented Generation (RAG). CareerCopilot AI uses retrieval in its workflows.",
        "Ehsan has experience with RAGs and LLMs, using LangChain and FAISS.",
        "He builds AI agents, APIs and ML pipelines with JSON outputs.",
        "Short answer \u2014 Yes. CareerCopilot AI is live on Render.",
        "He uses Python, FastAPI, PostgreSQL, Docker and GitHub Actions.",
        "Ehsan is open to freelance and remote work only. You can email ehsanullah.contact@gmail.com.",
        "Absolutely; Ehsan co-built CareerCopilot AI with Mouzan Raza.",
    ],
)
def test_realistic_good_answers_are_accepted(answer):
    ok, reason = evaluate(answer, KNOWLEDGE)
    assert ok, reason


def test_answer_naming_excluded_work_is_rejected_even_if_words_look_harmless():
    ok, _ = evaluate("Ehsan also built an ML series.", KNOWLEDGE)
    assert not ok


def test_rejection_logs_which_numbers_and_names_caused_it(caplog):
    with caplog.at_level(logging.INFO):
        evaluate("He has 10,000 users and built ShopBot for Acme Corp.", KNOWLEDGE)
    logged = caplog.text
    assert "10,000" in logged
    assert "ShopBot" in logged
    assert "Acme" in logged
