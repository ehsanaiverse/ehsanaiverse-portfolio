"""FastAPI app: GET /api/health and POST /api/ask."""
import json
import logging
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agent import LLM, answer_question, get_model
from ratelimit import RateLimiter

KNOWLEDGE_PATH = Path(__file__).resolve().parent / "knowledge.json"

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)


class AskResponse(BaseModel):
    answer: str
    steps: list[str]


def client_ip(request: Request) -> str:
    """Last X-Forwarded-For address (appended by Render's proxy), else the socket peer.

    Earlier entries are supplied by the client and can be spoofed.
    """
    forwarded = request.headers.get("x-forwarded-for", "")
    last = forwarded.split(",")[-1].strip()
    if last:
        return last
    return request.client.host if request.client else "unknown"


def create_app(
    llm: LLM | None = None,
    limiter: RateLimiter | None = None,
    allowed_origins: list[str] | None = None,
) -> FastAPI:
    logger.info("GROQ_API_KEY set: %s, GROQ_MODEL: %s", bool(os.environ.get("GROQ_API_KEY")), get_model())
    knowledge = json.loads(KNOWLEDGE_PATH.read_text(encoding="utf-8"))
    limiter = limiter or RateLimiter(
        limit=int(os.environ.get("RATE_LIMIT_PER_MINUTE", "10")), window_seconds=60
    )
    if allowed_origins is None:
        raw = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173")
        allowed_origins = [o.strip() for o in raw.split(",") if o.strip()]

    app = FastAPI(title="ehsanaiverse agent")
    app.add_middleware(
        CORSMiddleware, allow_origins=allowed_origins, allow_methods=["GET", "POST"], allow_headers=["*"]
    )

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/api/ask", response_model=AskResponse)
    def ask(body: AskRequest, request: Request) -> dict:
        ip = client_ip(request)
        if not limiter.allow(ip):
            raise HTTPException(
                status_code=429,
                detail="Too many questions. Please wait a moment.",
                headers={"Retry-After": str(limiter.retry_after(ip))},
            )
        return answer_question(body.question, knowledge, llm)

    return app


app = create_app()
