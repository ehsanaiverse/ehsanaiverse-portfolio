import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  askAgent,
  warmUp,
  AgentError,
  AgentTimeoutError,
  AgentNetworkError,
  AgentRateLimitError,
  AgentServerError,
  AgentResponseError,
} from './api.js'

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

// A fetch that never answers and rejects only when its signal aborts.
function hangingFetch() {
  return vi.fn(
    (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () =>
          reject(new DOMException('The operation was aborted.', 'AbortError')),
        )
      }),
  )
}

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'https://agent.test')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe('askAgent', () => {
  it('POSTs the question as JSON to VITE_API_URL + /api/ask', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ answer: 'Hi', steps: ['a'] }))
    vi.stubGlobal('fetch', fetchMock)

    await askAgent('Has he built RAG systems?')

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://agent.test/api/ask')
    expect(init.method).toBe('POST')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(JSON.parse(init.body)).toEqual({ question: 'Has he built RAG systems?' })
  })

  it('returns { answer, steps } from the response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ answer: 'Yes.', steps: ['read', 'answer'] })))
    await expect(askAgent('q')).resolves.toEqual({ answer: 'Yes.', steps: ['read', 'answer'] })
  })

  it('does not double the slash when VITE_API_URL ends with one', async () => {
    vi.stubEnv('VITE_API_URL', 'https://agent.test/')
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ answer: 'x', steps: [] }))
    vi.stubGlobal('fetch', fetchMock)
    await askAgent('q')
    expect(fetchMock.mock.calls[0][0]).toBe('https://agent.test/api/ask')
  })

  it('treats a missing steps field as an empty list', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ answer: 'x' })))
    await expect(askAgent('q')).resolves.toEqual({ answer: 'x', steps: [] })
  })

  it('rejects with AgentTimeoutError after 20 seconds, not before', async () => {
    vi.useFakeTimers()
    const fetchMock = hangingFetch()
    vi.stubGlobal('fetch', fetchMock)

    const result = askAgent('q')
    const assertion = expect(result).rejects.toBeInstanceOf(AgentTimeoutError)

    await vi.advanceTimersByTimeAsync(19_999)
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    await assertion
  })

  it('rejects with AgentNetworkError when fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(askAgent('q')).rejects.toBeInstanceOf(AgentNetworkError)
  })

  it('rejects with AgentRateLimitError on 429', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ detail: 'slow down' }, 429)))
    const error = await askAgent('q').catch((e) => e)
    expect(error).toBeInstanceOf(AgentRateLimitError)
    expect(error.status).toBe(429)
  })

  it('rejects with AgentServerError carrying the status on other non-OK responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 503)))
    const error = await askAgent('q').catch((e) => e)
    expect(error).toBeInstanceOf(AgentServerError)
    expect(error.status).toBe(503)
  })

  it('rejects with AgentResponseError when the body is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 200 })))
    await expect(askAgent('q')).rejects.toBeInstanceOf(AgentResponseError)
  })

  it('rejects with AgentResponseError when answer is missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ steps: [] })))
    await expect(askAgent('q')).rejects.toBeInstanceOf(AgentResponseError)
  })

  it('makes every typed error an AgentError with a stable name', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, 429)))
    const error = await askAgent('q').catch((e) => e)
    expect(error).toBeInstanceOf(AgentError)
    expect(error.name).toBe('AgentRateLimitError')
  })
})

describe('warmUp', () => {
  it('GETs /api/health and resolves true when the agent answers', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ status: 'ok' }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(warmUp()).resolves.toBe(true)

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://agent.test/api/health')
    expect(init.method ?? 'GET').toBe('GET')
  })

  it('retries once after a quick failure and resolves true if the retry works', async () => {
    vi.useFakeTimers()
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(jsonResponse({ status: 'ok' }))
    vi.stubGlobal('fetch', fetchMock)

    const result = warmUp({ retryDelayMs: 1000 })
    await vi.advanceTimersByTimeAsync(1000)

    await expect(result).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('resolves false, never rejects, when the retry fails too', async () => {
    vi.useFakeTimers()
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}, 503))
    vi.stubGlobal('fetch', fetchMock)

    const result = warmUp({ retryDelayMs: 1000 })
    await vi.advanceTimersByTimeAsync(1000)

    await expect(result).resolves.toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('waits 60 seconds before giving up, so a cold start is not an error', async () => {
    vi.useFakeTimers()
    const fetchMock = hangingFetch()
    vi.stubGlobal('fetch', fetchMock)

    const result = warmUp()
    await vi.advanceTimersByTimeAsync(59_999)
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(false)

    await vi.advanceTimersByTimeAsync(1)
    await expect(result).resolves.toBe(false)
  })

  it('does not retry after a timeout', async () => {
    vi.useFakeTimers()
    const fetchMock = hangingFetch()
    vi.stubGlobal('fetch', fetchMock)

    const result = warmUp()
    await vi.advanceTimersByTimeAsync(60_000)
    await vi.advanceTimersByTimeAsync(10_000)

    await expect(result).resolves.toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
