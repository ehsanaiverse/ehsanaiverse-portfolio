"""answer_question: LLM first, evaluator second, keyword fallback otherwise. The LLM is always a fake."""
import pytest

from agent import LLMUnavailable, answer_question


def fake_llm(reply: str):
    calls: list[str] = []

    def llm(system: str, question: str) -> str:
        calls.append(question)
        return reply

    llm.calls = calls  # type: ignore[attr-defined]
    return llm


def broken_llm(system: str, question: str) -> str:
    raise LLMUnavailable("simulated outage")


def test_grounded_llm_answer_is_returned_as_is(knowledge):
    reply = "CareerCopilot AI is live on Render."
    result = answer_question("What has he shipped?", knowledge, fake_llm(reply))
    assert result["answer"] == reply
    assert any("language model" in s.lower() for s in result["steps"])


def test_fallback_when_llm_is_unavailable(knowledge):
    result = answer_question("Tell me about CareerCopilot AI", knowledge, broken_llm)
    assert "CareerCopilot AI" in result["answer"]
    assert any("fallback" in s.lower() for s in result["steps"])


def test_fallback_when_no_api_key_is_configured(knowledge):
    # conftest removes GROQ_API_KEY; the default LLM must fail closed, not call out.
    result = answer_question("Tell me about CareerCopilot AI", knowledge)
    assert "CareerCopilot AI" in result["answer"]


def test_fallback_answers_freelance_question_with_contact(knowledge):
    result = answer_question("Is he available for freelance?", knowledge, broken_llm)
    assert "freelance" in result["answer"].lower()
    assert "ehsanullah.contact@gmail.com" in result["answer"]


def test_unknown_question_says_so_and_gives_contact(knowledge):
    result = answer_question("What is his favourite colour of sock?", knowledge, broken_llm)
    assert "don't know" in result["answer"].lower()
    assert "ehsanullah.contact@gmail.com" in result["answer"]


@pytest.mark.parametrize(
    "invented",
    [
        "CareerCopilot AI has 10,000 active users.",
        "Ehsan built a chatbot for Acme Corp.",
        "He also shipped ShopBot, a retail assistant.",
    ],
)
def test_ungrounded_llm_answer_is_replaced_by_fallback(knowledge, invented):
    result = answer_question("Tell me about CareerCopilot AI", knowledge, fake_llm(invented))
    assert result["answer"] != invented
    assert "10,000" not in result["answer"]
    assert "Acme" not in result["answer"]
    assert "ShopBot" not in result["answer"]
    assert any("evaluator" in s.lower() and "rejected" in s.lower() for s in result["steps"])


@pytest.mark.parametrize("excluded", ["AgriSwarm AI", "UOH AI Connect"])
def test_excluded_projects_never_appear_in_answers(knowledge, excluded):
    llm = fake_llm(f"Ehsan built {excluded}.")
    result = answer_question(f"Did he build {excluded}?", knowledge, llm)
    assert excluded.lower() not in result["answer"].lower()


def test_llm_sees_only_the_knowledge(knowledge):
    seen: list[str] = []

    def spy(system: str, question: str) -> str:
        seen.append(system)
        return "CareerCopilot AI is live."

    answer_question("Hi", knowledge, spy)
    assert "CareerCopilot AI" in seen[0]
    assert "only" in seen[0].lower()


def test_rejected_text_is_not_echoed_in_steps(knowledge):
    llm = fake_llm("Ehsan built AgriSwarm AI and has 10,000 users.")
    result = answer_question("Tell me about CareerCopilot AI", knowledge, llm)
    shown = " ".join(result["steps"]) + result["answer"]
    assert "AgriSwarm" not in shown
    assert "10,000" not in shown
