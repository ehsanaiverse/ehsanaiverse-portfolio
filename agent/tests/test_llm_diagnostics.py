"""LLM failures must be visible in the logs, not swallowed. No real network calls."""
import importlib
import logging
import sys
import types

import pytest

import agent
from agent import LLMUnavailable, answer_question


def test_groq_package_is_importable():
    module = importlib.import_module("groq")
    assert hasattr(module, "Groq")


def test_llm_failure_is_logged_with_type_and_message(knowledge, caplog):
    def broken(system: str, question: str) -> str:
        raise RuntimeError("boom 503")

    with caplog.at_level(logging.WARNING):
        answer_question("Tell me about CareerCopilot AI", knowledge, broken)

    warnings = [r for r in caplog.records if r.levelno == logging.WARNING]
    assert warnings, "the failure was swallowed without a log line"
    assert "RuntimeError" in warnings[0].getMessage()
    assert "boom 503" in warnings[0].getMessage()


def test_missing_key_is_logged(knowledge, caplog):
    with caplog.at_level(logging.WARNING):
        answer_question("Tell me about CareerCopilot AI", knowledge)  # default LLM, no key
    assert "GROQ_API_KEY" in caplog.text


def test_groq_error_keeps_original_type_and_message(monkeypatch):
    class AuthenticationError(Exception):
        pass

    class FakeGroq:
        def __init__(self, **kwargs):
            pass

        @property
        def chat(self):
            raise AuthenticationError("Invalid API Key")

    monkeypatch.setenv("GROQ_API_KEY", "sk-test-not-real")
    monkeypatch.setitem(sys.modules, "groq", types.SimpleNamespace(Groq=FakeGroq))

    with pytest.raises(LLMUnavailable) as caught:
        agent.groq_llm("system", "question")
    assert "AuthenticationError" in str(caught.value)
    assert "Invalid API Key" in str(caught.value)


def test_startup_logs_key_presence_and_model_but_never_the_key(monkeypatch, caplog):
    monkeypatch.setenv("GROQ_API_KEY", "sk-secret-value-123")
    from main import create_app

    with caplog.at_level(logging.INFO):
        create_app(llm=lambda s, q: "x")

    assert "GROQ_API_KEY set: True" in caplog.text
    assert agent.MODEL in caplog.text
    assert "sk-secret-value-123" not in caplog.text


def test_startup_logs_missing_key(caplog):
    from main import create_app

    with caplog.at_level(logging.INFO):
        create_app(llm=lambda s, q: "x")
    assert "GROQ_API_KEY set: False" in caplog.text


def test_gpt_oss_uses_low_reasoning_and_hides_it():
    options = agent.model_options("openai/gpt-oss-120b")
    assert options["reasoning_effort"] == "low"
    assert options["include_reasoning"] is False


def test_llama_gets_no_reasoning_options():
    assert agent.model_options("llama-3.3-70b-versatile") == {}
