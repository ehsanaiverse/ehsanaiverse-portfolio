"""The evaluator rejects answers that pair a project with a tech term its own notes do not name."""
import logging

import pytest

from evaluator import _names, evaluate, terms_in
import agent

# The exact answers the live agent gave that knowledge.json does not support.
BAD_CAREERCOPILOT_MULTI_AGENT = (
    "Ehsan's multi-agent work appears in two case studies:\n\n"
    "* **CareerCopilot AI** \u2013 built around LangGraph workflows that coordinate several agents "
    "and even include retrieval steps inside the flow.\n"
    "* **Social Media Auto-Poster** \u2013 also built with LangGraph, using multiple agents to manage "
    "posting to LinkedIn, Instagram and (test\u2011only) X.\n\n"
    "Both projects showcase his expertise in orchestrating several AI agents together."
)
BAD_FAISS_CHROMA = (
    "Yes. Ehsan has built RAG (Retrieval\u2011Augmented Generation) systems, notably in the "
    "**CareerCopilot AI** product, which incorporates retrieval inside its LangGraph workflows. "
    "He also uses RAG\u2011related tools such as FAISS, Chroma and other vector stores in his projects."
)


@pytest.mark.parametrize(
    "answer, culprit",
    [
        (BAD_CAREERCOPILOT_MULTI_AGENT, "multi-agent"),
        (BAD_FAISS_CHROMA, "FAISS"),
        ("CareerCopilot AI uses FAISS for retrieval.", "FAISS"),
        ("CareerCopilot AI is live. It stores vectors in Chroma.", "Chroma"),
        ("Social Media Auto-Poster uses FastAPI and SQLite checkpoints.", "FastAPI"),
        ("CareerCopilot AI uses SQLite checkpoints.", "SQLite"),
        ("The Auto-Poster is a multi-agent system built with LangGraph.", "multi-agent"),
        ("DawaCheck Rx was built with LangGraph.", "LangGraph"),
        ("Multi-agent systems: CareerCopilot AI and Social Media Auto-Poster.", "multi-agent"),
        ("CareerCopilot AI and Social Media Auto-Poster both use SQLite.", "SQLite"),
        ("Each project uses embeddings and a vector database.", "vector store"),
        ("Social Media Auto-Poster uses LangChain.", "LangChain"),
    ],
)
def test_rejects_project_paired_with_a_term_its_notes_do_not_name(knowledge, answer, culprit):
    ok, reason = evaluate(answer, knowledge)
    assert not ok
    assert culprit in reason


@pytest.mark.parametrize(
    "answer",
    [
        "CareerCopilot AI is live on Render with CI-gated deploys, built around LangGraph workflows.",
        "Social Media Auto-Poster is built with LangGraph and SQLite checkpoints, and publishes to LinkedIn and Instagram.",
        "CareerCopilot AI includes retrieval inside its LangGraph workflows.",
        "Yes. Ehsan has built RAG systems: CareerCopilot AI includes retrieval inside its workflows.",
        "CareerCopilot AI is his strongest project. It is live on Render, and it uses an in-memory store.",
        "* **CareerCopilot AI** \u2013 live on Render, built around LangGraph workflows.\n"
        "* **Social Media Auto-Poster** \u2013 built with LangGraph and SQLite checkpoints.",
        "Ehsan's supporting skills include FAISS and Chroma.",
        "Ehsan builds multi-agent systems and RAG products with LangGraph, LangChain and FastAPI.",
        "Ehsan has experience with RAGs and LLMs, using LangChain and FAISS.",
        "He uses Python, FastAPI, PostgreSQL, Docker and GitHub Actions.",
        "DawaCheck Rx was built by a team of 3 at Haripur Builders Hack Day.",
        "LangGraph powers both CareerCopilot AI and Social Media Auto-Poster.",
        "Both projects are built around LangGraph.",
    ],
)
def test_accepts_realistic_answers_that_stay_inside_each_projects_notes(knowledge, answer):
    ok, reason = evaluate(answer, knowledge)
    assert ok, reason


def test_pronoun_carries_the_previous_project_into_the_next_sentence(knowledge):
    ok, _ = evaluate("CareerCopilot AI is live on Render. It also uses FAISS.", knowledge)
    assert not ok


def test_a_new_project_name_resets_the_carry_over(knowledge):
    ok, reason = evaluate(
        "CareerCopilot AI is live on Render. Social Media Auto-Poster uses SQLite checkpoints.", knowledge
    )
    assert ok, reason


def test_short_project_names_are_recognised(knowledge):
    ok, _ = evaluate("CareerCopilot uses FAISS.", knowledge)
    assert not ok


def test_rejection_logs_the_project_and_the_term(knowledge, caplog):
    with caplog.at_level(logging.INFO):
        evaluate("CareerCopilot AI uses FAISS.", knowledge)
    assert "CareerCopilot AI" in caplog.text
    assert "FAISS" in caplog.text
    assert "project" in caplog.text.lower()


def test_agent_falls_back_when_the_model_makes_an_unsupported_project_claim(knowledge):
    result = agent.answer_question(
        "What tools does CareerCopilot use?", knowledge, llm=lambda _s, _q: "CareerCopilot AI uses FAISS."
    )
    assert "FAISS" not in result["answer"]
    assert any("rejected" in s.lower() for s in result["steps"])


def test_rejected_step_names_project_claims(knowledge):
    result = agent.answer_question("anything", knowledge, llm=lambda _s, _q: "CareerCopilot AI uses FAISS.")
    assert "Evaluator rejected the answer (unsupported numbers, names or project claims): using keyword fallback" in result["steps"]


def test_system_prompt_forbids_attributing_skills_to_projects(knowledge):
    prompt = agent.build_system_prompt(knowledge)
    assert "only the knowledge below" in prompt.lower()
    assert "never attribute" in prompt.lower()
    assert "that project's own entry" in prompt.lower()
    assert "multi-agent" in prompt.lower()
    assert "I don't have that in my notes" in prompt


def test_every_tech_looking_word_in_a_projects_notes_is_in_the_term_list(knowledge):
    """Drift guard: a new tool added to a project's facts must also be known to the evaluator.

    If this fails, add the tool to `skills` in portfolio.json (then rebuild knowledge.json) or to
    TECH_EXTRA in evaluator.py. If the word is a person, place or date, add it to NOT_TECH below.
    """
    NOT_TECH = {"AI", "Urdu", "Haripur", "Builders", "Hack", "Day", "Dec", "Mouzan", "Raza", "TypeScript"}  # TypeScript: Blood-Coord README stack, not one of Ehsan's listed skills
    missing = []
    for project in knowledge["projects"]:
        notes = [project.get("summary", ""), project.get("credit", ""), *project.get("facts", []), *project.get("gaps", [])]
        for note in notes:
            for word in _names(note):
                if word not in NOT_TECH and not terms_in(word, knowledge):
                    missing.append(f"{project['name']}: {word}")
    assert not missing, f"Unknown words in project notes: {missing}"
