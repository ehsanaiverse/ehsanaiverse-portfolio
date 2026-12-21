# Decisions

Last updated: 2026-12-21

## Design
- Palette: Gray `#2B2D31`, Silver `#D9DADC`, Yellow `#FFC93C`. Wire them in as Tailwind theme tokens so they change in one place.
- Fonts: Inter Tight (headings), Inter (body), JetBrains Mono (agent trace and status). Self-hosted from `@fontsource-variable/*`, latin subset only, `font-display: swap` (`src/fonts.css`).

### Tokens, theme and contrast
- Tokens are CSS variables in `src/index.css` (`:root` = light, `.dark` = dark), exposed to Tailwind through `@theme inline` (`bg-page`, `text-fg`, `text-muted`, `border-edge`, `bg-accent`...). Change a colour there only.
- Yellow `#FFC93C` is the only accent. It fails contrast on light backgrounds (about 1.5:1), so in light mode it is used only as a fill behind gray text, a decorative rule and link underlines; links, focus ring and status mark are gray there.
- Theme: `dark` class on `<html>`. Stored choice (`localStorage.theme`) wins, otherwise `prefers-color-scheme`. Nothing is stored until the visitor toggles. An inline script in `index.html` sets the class before first paint; `useTheme` does the same at runtime. Both are tested.
- Forbidden and guarded by a test: gradients, particles, typing effects, neon or lime, skill bars, stock AI visuals.
- Contrast (WCAG 2.x), asserted in `src/styles.test.js` (4.5 for text, 3 for UI):

| Pair | Dark | Light |
| --- | --- | --- |
| text on page | 9.86 | 12.55 |
| text on surface | 8.54 | 13.79 |
| muted on page | 5.92 | 6.19 |
| muted on surface | 5.13 | 6.80 |
| link on page | 8.98 | 12.55 |
| button text on yellow | 8.98 | 8.98 |
| focus ring on page | 8.98 | 12.55 |
| focus ring on surface | 7.78 | 13.79 |
| control border on page | 3.48 | 3.80 |
| control border on surface | asserted in `styles.test.js` | asserted in `styles.test.js` |
| status mark on page | 8.98 | 12.55 |

## Socials
Handle `@ehsanaiverse` on GitHub, LinkedIn, Instagram, Hugging Face and Discord, plus email `ehsanullah.contact@gmail.com`. **No X.** Profile URLs are not in the content pack yet, so `portfolio.json` stores handles only. The footer links a social only when its entry has a confirmed `url`, so nothing is guessed. Discord stays out of the footer until there is an invite link. After adding `url` fields, run `cd agent && python build_knowledge.py` (the drift test fails otherwise).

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
- **Grounding:** the system prompt restricts the model to the knowledge, and `evaluator.py` runs on every LLM answer at runtime. It rejects answers with numbers or capitalised names that aren't in `knowledge.json`, and the keyword fallback answers instead. It also rejects a tool or skill attached to a project whose own notes don't name it (`project claims`, logged as e.g. `CareerCopilot AI + FAISS`; `skills` are general and say nothing about which project used what). Terms come from `skills`, `TECH_EXTRA` and `CONCEPTS` (multi-agent, retrieval/RAG, tool calling, vector store) in `evaluator.py`; a drift test fails if a project's notes name a tool the evaluator doesn't know, so add new tools to `skills` or `TECH_EXTRA`. It's a heuristic: it can't catch an invented lowercase claim or a term outside that list.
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
The free web service sleeps after inactivity. The first request after a sleep can take **30–50 s** to wake. The frontend calls `GET /api/health` on page load (`warmUp()` in `lib/api.js`) and shows a "waking up" state until it answers. The health check waits **60 s** before giving up, so a cold start is never shown as an error. It retries once after a quick failure (not after a timeout). `askAgent()` has a 20 s timeout and throws typed errors (`AgentTimeoutError`, `AgentNetworkError`, `AgentRateLimitError`, `AgentServerError`, `AgentResponseError`). `/api/ask` still answers from the keyword fallback if Groq fails, but it can't answer while the service itself is asleep.

## Frontend deploy
Static site `ehsanullah` in `render.yaml`: `rootDir: frontend`, build `npm ci && npm run build`, publish `dist`, branch `dev`, `NODE_VERSION=22`, `VITE_API_URL=https://ehsanaiverse-agent.onrender.com` (baked in at build, not a secret), SPA rewrite `/*` to `/index.html`. After the first deploy, add `https://ehsanullah.onrender.com` to `ALLOWED_ORIGINS` on the agent service, or the browser will block `/api/ask`.

## Agent UI (Phase 2)
- **Graph = 3 nodes: Orchestrator, Knowledge, Evaluator.** No Tools or Memory node until the agent really has them. "Knowledge" (not "RAG") because there is no vector search: the whole `knowledge.json` goes into the prompt, and the fallback is keyword matching.
- **Honest highlighting.** `lib/stepsToNodes.js` lights a node only when a real `steps` string proves it ran. Orchestrator: "Read the question". Knowledge: "Asked the language model, limited to ... knowledge base" (not counted if the model was unavailable) or "Keyword fallback matched". Evaluator: "Evaluator checked/rejected". Unknown steps light nothing. Connectors are decorative and never highlighted. A test checks the step texts still exist in `agent/agent.py`, so changing a step string there means updating the mapping.
- **Non-colour cues.** Active node: solid border, check glyph and a text state. Inactive: dashed border, dash glyph, "Did not run" (or "Waiting" before the first question).
- **Cold start.** A question asked while the agent is waking is queued and sent once the health check finishes (or fails, then one try), so the 20 s ask timeout never covers the ~50 s wake.
- **Offline answers.** On any agent error the chat shows an alert plus `fallbackAnswers.js`, labelled "Offline answer from my site notes. The agent did not run." Built from `portfolio.json` fields only. No trace is shown (nothing ran).
- **Suggested questions.** The first 3 of `suggestedQuestions`: RAG, shipped to production, freelance. "Which projects use multiple agents?" is parked at position 4 until a project's notes confirm multi-agent (the evaluator now rejects that claim without it).
- **Live regions.** The page has one `role="status"` (the agent status line). The answer area uses `aria-live="polite"`, and errors use `role="alert"`.

## Dev dependencies
ESLint is pinned to v9 because `eslint-plugin-react` does not support v10 yet. Framer Motion is not used and not installed; the UI needs only CSS (`motion-safe:` and the global reduced-motion rule).
