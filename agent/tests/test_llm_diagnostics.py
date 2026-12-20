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
    assert agent.get_model() in caplog.text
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


def test_default_model_is_gpt_oss_120b(monkeypatch):
    monkeypatch.delenv("GROQ_MODEL", raising=False)
    assert agent.get_model() == "openai/gpt-oss-120b"


def test_model_can_be_overridden_by_env(monkeypatch):
    monkeypatch.setenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    assert agent.get_model() == "llama-3.3-70b-versatile"


def _fake_groq(monkeypatch, finish_reason: str, content: str = "CareerCopilot AI is live."):
    """Install a fake groq package. Returns the kwargs the code passed to create()."""
    seen: dict = {}

    def create(**kwargs):
        seen.update(kwargs)
        message = types.SimpleNamespace(content=content)
        return types.SimpleNamespace(choices=[types.SimpleNamespace(message=message, finish_reason=finish_reason)])

    class FakeGroq:
        def __init__(self, **kwargs):
            self.chat = types.SimpleNamespace(completions=types.SimpleNamespace(create=create))

    monkeypatch.setenv("GROQ_API_KEY", "sk-test-not-real")
    monkeypatch.setitem(sys.modules, "groq", types.SimpleNamespace(Groq=FakeGroq))
    return seen


def test_request_allows_1024_tokens(monkeypatch):
    seen = _fake_groq(monkeypatch, finish_reason="stop")
    assert agent.groq_llm("system", "question") == "CareerCopilot AI is live."
    assert seen["max_tokens"] == 1024


def test_truncated_response_is_an_llm_failure_and_is_logged(monkeypatch, caplog):
    _fake_groq(monkeypatch, finish_reason="length", content="CareerCopilot AI is")
    with caplog.at_level(logging.WARNING):
        with pytest.raises(LLMUnavailable) as caught:
            agent.groq_llm("system", "question")
    assert "length" in str(caught.value)
    assert "finish_reason=length" in caplog.text


def test_truncated_answer_falls_back_instead_of_being_shown(monkeypatch, knowledge):
    _fake_groq(monkeypatch, finish_reason="length", content="CareerCopilot AI is")
    result = answer_question("Is he available for freelance?", knowledge)
    assert result["answer"] != "CareerCopilot AI is"
    assert "freelance" in result["answer"].lower()
    assert any("unavailable" in s.lower() for s in result["steps"])
