const ASK_TIMEOUT_MS = 20_000
const HEALTH_TIMEOUT_MS = 60_000 // Render free tier can take ~50 s to wake.
const WARM_RETRY_DELAY_MS = 3_000

export class AgentError extends Error {
  name = 'AgentError'
}
export class AgentTimeoutError extends AgentError {
  name = 'AgentTimeoutError'
}
export class AgentNetworkError extends AgentError {
  name = 'AgentNetworkError'
}
export class AgentRateLimitError extends AgentError {
  name = 'AgentRateLimitError'
  status = 429
}
export class AgentServerError extends AgentError {
  name = 'AgentServerError'
  constructor(status, options) {
    super(`The agent answered with status ${status}.`, options)
    this.status = status
  }
}
export class AgentResponseError extends AgentError {
  name = 'AgentResponseError'
}

const baseUrl = () => (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Runs fn(signal) and turns an abort into AgentTimeoutError and any other
// non-Agent failure (fetch rejecting, body read failing) into AgentNetworkError.
async function withTimeout(timeoutMs, fn) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fn(controller.signal)
  } catch (cause) {
    if (cause instanceof AgentError) throw cause
    if (controller.signal.aborted) {
      throw new AgentTimeoutError(`No answer within ${timeoutMs / 1000} seconds.`, { cause })
    }
    throw new AgentNetworkError('Could not reach the agent.', { cause })
  } finally {
    clearTimeout(timer)
  }
}

function checkStatus(response) {
  if (response.status === 429) throw new AgentRateLimitError('Too many questions. Try again in a minute.')
  if (!response.ok) throw new AgentServerError(response.status)
}

export function askAgent(question) {
  return withTimeout(ASK_TIMEOUT_MS, async (signal) => {
    const response = await fetch(`${baseUrl()}/api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal,
    })
    checkStatus(response)

    let data
    try {
      data = JSON.parse(await response.text())
    } catch (cause) {
      if (signal.aborted) throw cause
      throw new AgentResponseError('The agent sent a reply that is not JSON.', { cause })
    }
    if (typeof data?.answer !== 'string') {
      throw new AgentResponseError('The agent reply has no answer.')
    }
    return { answer: data.answer, steps: Array.isArray(data.steps) ? data.steps : [] }
  })
}

function checkHealth(timeoutMs) {
  return withTimeout(timeoutMs, async (signal) => {
    checkStatus(await fetch(`${baseUrl()}/api/health`, { signal }))
  })
}

// Wakes the agent in the background. Never rejects: true when it answers,
// false when it does not. Retries once after a quick failure, not after a timeout.
export async function warmUp({ timeoutMs = HEALTH_TIMEOUT_MS, retryDelayMs = WARM_RETRY_DELAY_MS } = {}) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await checkHealth(timeoutMs)
      return true
    } catch (error) {
      if (error instanceof AgentTimeoutError || attempt === 1) return false
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs))
    }
  }
  return false
}
