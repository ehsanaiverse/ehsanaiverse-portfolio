"""HTTP layer. The LLM is always a fake; the rate limiter is always injected."""
import pytest
from fastapi.testclient import TestClient

from main import create_app
from ratelimit import RateLimiter


def good_llm(system: str, question: str) -> str:
    return "CareerCopilot AI is live on Render."


def broken_llm(system: str, question: str) -> str:
    raise RuntimeError("simulated outage")


def make_client(llm=good_llm, limit: int = 100, origins=("http://localhost:5173",)) -> TestClient:
    limiter = RateLimiter(limit=limit, window_seconds=60)
    return TestClient(create_app(llm=llm, limiter=limiter, allowed_origins=list(origins)))


def test_health_returns_ok():
    response = make_client().get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_ask_returns_answer_and_steps():
    response = make_client().post("/api/ask", json={"question": "What has he shipped?"})
    body = response.json()
    assert response.status_code == 200
    assert body["answer"] == "CareerCopilot AI is live on Render."
    assert isinstance(body["steps"], list) and body["steps"]


def test_ask_returns_fallback_not_an_error_when_llm_fails():
    response = make_client(llm=broken_llm).post(
        "/api/ask", json={"question": "Is he available for freelance?"}
    )
    assert response.status_code == 200
    assert "freelance" in response.json()["answer"].lower()


@pytest.mark.parametrize("payload", [{}, {"question": ""}, {"question": "x" * 501}])
def test_ask_rejects_bad_questions(payload):
    assert make_client().post("/api/ask", json=payload).status_code == 422


def test_ask_is_rate_limited_per_client():
    client = make_client(limit=2)
    headers = {"X-Forwarded-For": "9.9.9.9"}
    codes = [client.post("/api/ask", json={"question": "hi"}, headers=headers).status_code for _ in range(3)]
    assert codes == [200, 200, 429]
    assert client.post("/api/ask", json={"question": "hi"}, headers=headers).headers["Retry-After"]


def test_rate_limit_is_keyed_on_last_x_forwarded_for_address():
    # Render appends the real client IP at the end; earlier entries are client-supplied.
    client = make_client(limit=1)
    ask = lambda xff: client.post(  # noqa: E731
        "/api/ask", json={"question": "hi"}, headers={"X-Forwarded-For": xff}
    ).status_code
    assert ask("1.1.1.1, 9.9.9.9") == 200
    assert ask("1.1.1.1, 9.9.9.9") == 429
    assert ask("5.5.5.5, 9.9.9.9") == 429  # spoofing the first entry doesn't help
    assert ask("1.1.1.1, 8.8.8.8") == 200  # different real client, same spoofed first entry


def test_health_is_not_rate_limited():
    client = make_client(limit=1)
    assert all(client.get("/api/health").status_code == 200 for _ in range(5))


def test_cors_allows_configured_origin_only():
    client = make_client()
    ok = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    bad = client.get("/api/health", headers={"Origin": "https://evil.example"})
    assert ok.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert "access-control-allow-origin" not in bad.headers
