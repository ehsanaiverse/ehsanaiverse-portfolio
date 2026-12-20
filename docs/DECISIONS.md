# Decisions

Last updated: 2026-12-20

## Design
- Palette: Gray `#2B2D31`, Silver `#D9DADC`, Yellow `#FFC93C`. Wire them in as Tailwind theme tokens so they change in one place.
- Fonts: Inter Tight (headings) and Inter (body).

## Socials
Handle `@ehsanaiverse` on GitHub, LinkedIn, Instagram, Hugging Face and Discord, plus email `ehsanullah.contact@gmail.com`. **No X.** Profile URLs are not in the content pack yet, so `portfolio.json` stores handles only.

## Publish gates
Launch now:
- CareerCopilot AI (live, co-built with Mouzan Raza; credit and permission confirmed).
- Social Media Auto-Poster (local-first, no public demo by design).
- DawaCheck Rx, as a hackathon story strip only (Haripur Builders Hack Day, 5 Dec 2026, team of 3).

Hold until the gate clears:
- Hamraaz: until the Render startup outage is fixed and the demo is live.
- MediBot RAG: until the manual test passes and it is deployed.
- Blood-Coord: until Mouzan's credit and permission are confirmed and the exposed credential in git history is rotated.
- ENGINE X (private work): description only, and only with lab/teammate credit and permission confirmed.

Held projects are kept **out of `portfolio.json`** (the frontend bundle is public, so listing them would leak their names). Add each one with `"status": "launch"` when its gate clears. `build_knowledge.py` also filters on `status == "launch"` as a second guard.

## Excluded (never published, never in the agent)
AgriSwarm AI, UOH AI Connect, the ML series. Not Ehsan's work or out of scope. `agent/tests/test_content_rules.py` scans site content, `knowledge.json` and agent code for them.

## Content rules
Real numbers only. Never invent users, ratings, clients or results. Do not repeat CareerCopilot's landing-page stats or Blood-Coord's donor stats (unverified). Do not claim TikTok.

## Architecture
- **Endpoints:** `GET /api/health`, `POST /api/ask` (body `{question}`, response `{answer, steps}`).
- **Single source of truth:** `frontend/src/data/portfolio.json`. The frontend imports it. `agent/build_knowledge.py` filters it to launch items and writes `agent/knowledge.json`. The generated file is committed because Render builds from `rootDir: agent` and cannot see `frontend/`. A test fails if the committed file is stale.
- **Grounding:** the system prompt restricts the model to the knowledge, and `evaluator.py` runs on every LLM answer at runtime. It rejects answers with numbers or capitalised names that aren't in `knowledge.json`, and the keyword fallback answers instead. It's a heuristic: it can't catch an invented lowercase claim.
- **Fallback:** if Groq is unreachable, has no key, or the evaluator rejects the draft, `/api/ask` answers from a keyword match over the knowledge. The Groq timeout is 8 s with no retries, so the fallback is fast.
- **Excluded work:** a question naming excluded work gets a fixed reply before the LLM is called, and an LLM draft naming it is rejected (`agent/excluded.py`, terms in `agent/excluded_topics.json`, which the content-rules test does not scan).
- **Model:** default `GROQ_MODEL` is `openai/gpt-oss-120b` (low reasoning effort, reasoning not returned). Override with the env var.
- **Fallback relevance:** generic words (AI, project, system, built...) are ignored when matching. With no specific match the reply is "I don't have that in my notes" plus the contact email.
- **No Dockerfile.** Render runs native Python (`render.yaml`). The empty `agent/Dockerfile` placeholder can be deleted.

## Rate limiting
In-memory sliding window per client IP, default 10 requests/minute (`RATE_LIMIT_PER_MINUTE`). The IP is the **last** address in `X-Forwarded-For` (Render's proxy appends the real client IP at the end; earlier entries are client-supplied), falling back to the socket peer.
- **The limit resets on every restart or deploy** and is not shared across instances.
- Using the last entry means a client-supplied header can't dodge the limit on Render. If the service is ever put behind another proxy or CDN, the last entry becomes that proxy's address; revisit then.

## Render free tier cold start
The free web service sleeps after inactivity. The first request after a sleep can take **30–50 s** to wake. The frontend should show a "waking up" state (for example after ~3 s without a response) and call `GET /api/health` to warm the service when the page loads. `/api/ask` still answers from the keyword fallback if Groq fails, but it can't answer while the service itself is asleep.
