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
The free web service sleeps after inactivity. The first request after a sleep can take **30–50 s** to wake. The frontend calls `GET /api/health` on page load (`warmUp()` in `lib/api.js`) and shows a "waking up" state until it answers. The health check waits **60 s** before giving up, so a cold start is never shown as an error. It retries once after a quick failure (not after a timeout). `askAgent()` has a 20 s timeout and throws typed errors (`AgentTimeoutError`, `AgentNetworkError`, `AgentRateLimitError`, `AgentServerError`, `AgentResponseError`). `/api/ask` still answers from the keyword fallback if Groq fails, but it can't answer while the service itself is asleep.

## Frontend deploy
Static site `ehsanullah` in `render.yaml`: `rootDir: frontend`, build `npm ci && npm run build`, publish `dist`, branch `dev`, `NODE_VERSION=22`, `VITE_API_URL=https://ehsanaiverse-agent.onrender.com` (baked in at build, not a secret), SPA rewrite `/*` to `/index.html`. After the first deploy, add `https://ehsanullah.onrender.com` to `ALLOWED_ORIGINS` on the agent service, or the browser will block `/api/ask`.

## Dev dependencies
ESLint is pinned to v9 because `eslint-plugin-react` does not support v10 yet. Framer Motion is not installed; add it in Phase 2 if the chat needs it.
