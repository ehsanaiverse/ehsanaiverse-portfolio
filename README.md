# ehsanaiverse portfolio

Single-page portfolio for Ehsan Ullah with an AI agent chat. See [CLAUDE.md](./CLAUDE.md) for the stack and rules, and [docs/DECISIONS.md](./docs/DECISIONS.md) for decisions and publish gates.

## Content: one source of truth

All profile and project facts live in `frontend/src/data/portfolio.json`. The agent's `agent/knowledge.json` is **generated** from it. Never edit `knowledge.json` by hand.

After changing `portfolio.json`, regenerate the agent's knowledge:

```
cd agent
python build_knowledge.py
```

Only projects with `"status": "launch"` are exported. A test fails if `knowledge.json` is out of date.

## Agent

```
cd agent
pip install -r requirements-dev.txt
pytest                                  # no real API calls; the LLM is mocked
uvicorn main:app --reload               # http://localhost:8000
```

Endpoints: `GET /api/health`, `POST /api/ask` with `{"question": "..."}` returning `{answer, steps}`.
Env vars (copy `agent/.env.example` to `agent/.env`): `GROQ_API_KEY`, `ALLOWED_ORIGINS`. Optional: `GROQ_MODEL`, `RATE_LIMIT_PER_MINUTE`.

## Deploy

`render.yaml` defines the agent as a free native-Python web service (`rootDir: agent`, health check `/api/health`). Set `GROQ_API_KEY` and `ALLOWED_ORIGINS` in the Render dashboard.
