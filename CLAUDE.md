# CLAUDE.md — ehsanaiverse portfolio

Personal portfolio of Ehsan Ullah, AI Engineer (brand "ehsanaiverse"). One single-page site with an AI agent chat that answers questions about Ehsan.

## My rules (always follow)
1. **Never run git commands.** At the end of every task, suggest the exact git commands, block by block, grouped with the related files. I run them myself.
2. **Explain the plan first and wait for my approval before writing code.**
3. **Keep reports short.** Don't run unnecessary commands or tests.
4. **Subagents: run only one at a time.**
5. **I don't edit code by hand.** All code changes go through you.
6. **Never commit secrets.** Only `.env.example` files. Never read or edit real `.env` files.

## Stack
- `frontend/` — React + Vite + Tailwind CSS. Single page. No animation library (CSS only, `prefers-reduced-motion` respected).
- `agent/` — FastAPI + Groq. Endpoints: `GET /api/health` and `POST /api/ask`. Answers come from `knowledge.json`. Response: `{ answer, steps }` (`steps` is a list).

## Folder map
- `frontend/src/components/` — Navbar, Hero, AgentChat, Projects (+ ProjectCard), Skills, About, Contact, Footer
- `frontend/src/data/portfolio.json` — all site content (projects, skills, bio, links). Single source of truth
- `frontend/src/data/fallbackAnswers.js` — canned answers when the agent API is unreachable
- `frontend/src/lib/api.js` — client for `POST /api/ask`
- `frontend/public/` — static assets (`resume.pdf`, `favicon.svg`, `projects/` images)
- `agent/main.py` — FastAPI app and `/api/*` routes
- `agent/agent.py` — Groq call, answer/steps logic, keyword fallback
- `agent/evaluator.py`, `agent/ratelimit.py` — grounding check and rate limiter
- `agent/knowledge.json` — the facts the agent may use. **Generated** by `python build_knowledge.py` from `portfolio.json`; never edit by hand
- `agent/tests/` — pytest suite (no real API calls)
- `render.yaml`, `.github/workflows/ci.yml` — deploy and CI
- `docs/DECISIONS.md` — palette, fonts, socials, publish gates, exclusions
- `docs/PROGRESS.md` — build checklist; update it as work finishes

## Run
- Frontend: `cd frontend && npm install && npm run dev` (Vite, http://localhost:5173)
- Agent: `cd agent && pip install -r requirements.txt && uvicorn main:app --reload` (http://localhost:8000)
- Env: copy each `.env.example` to `.env` yourself and fill in values. I never touch real `.env` files.

## Conventions
- Style: simple and professional, light animations, mobile-first, accessible (semantic HTML, alt text, visible focus, keyboard support, `prefers-reduced-motion` respected, good contrast).
- Colour palette and fonts: decided in `docs/DECISIONS.md`. Use Tailwind theme tokens so they can change in one place.
- Content goes in `src/data/portfolio.json`, not hard-coded in components. After editing it, run `cd agent && python build_knowledge.py`.
- Components: function components, one per file, PascalCase names. Keep them small.
- The agent must answer only from `knowledge.json`. If it doesn't know, it says so rather than guessing.
- The chat must degrade gracefully: use `fallbackAnswers.js` if the API fails.
- Python: type hints, small functions. No secrets in code; read them from environment variables.
- Keep dependencies minimal. Ask before adding a new one.

## Progress
Update `docs/PROGRESS.md` when a task finishes.
