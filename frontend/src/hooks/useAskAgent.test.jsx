import { describe, it, expect, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useAskAgent } from './useAskAgent.js'
import portfolio from '../data/portfolio.json'
import {
  AgentNetworkError,
  AgentRateLimitError,
  AgentResponseError,
  AgentServerError,
  AgentTimeoutError,
} from '../lib/api.js'

const REPLY = { answer: 'He has built two RAG-style systems.', steps: ['Read the question', 'Asked the language model, limited to'] }

function deferred() {
  let resolve, reject
  const promise = new Promise((res, rej) => ((resolve = res), (reject = rej)))
  return { promise, resolve, reject }
}

function setup(initialStatus = 'ready', ask = vi.fn().mockResolvedValue(REPLY)) {
  const hook = renderHook(({ status }) => useAskAgent({ status, ask }), { initialProps: { status: initialStatus } })
  return { ...hook, ask }
}

describe('useAskAgent', () => {
  it('starts idle with nothing to show', () => {
    const { result } = setup()
    expect(result.current).toMatchObject({ state: 'idle', answer: null, steps: null, error: null, offline: false })
  })

  it('goes loading, then answer with the real steps', async () => {
    const d = deferred()
    const { result, ask } = setup('ready', vi.fn(() => d.promise))
    act(() => void result.current.submit('  Has he built RAG?  '))
    expect(result.current.state).toBe('loading')
    expect(ask).toHaveBeenCalledWith('Has he built RAG?')
    await act(async () => d.resolve(REPLY))
    expect(result.current).toMatchObject({ state: 'answer', answer: REPLY.answer, steps: REPLY.steps, offline: false })
  })

  it('does not call the agent for an empty or blank question', () => {
    const { result, ask } = setup()
    act(() => void result.current.submit('   '))
    expect(ask).not.toHaveBeenCalled()
    expect(result.current.state).toBe('idle')
  })

  it('queues the question while the agent wakes and sends it once when ready', async () => {
    const { result, ask, rerender } = setup('waking')
    act(() => void result.current.submit('Is he available?'))
    expect(result.current.state).toBe('waking')
    expect(ask).not.toHaveBeenCalled()
    rerender({ status: 'ready' })
    await waitFor(() => expect(result.current.state).toBe('answer'))
    expect(ask).toHaveBeenCalledTimes(1)
    expect(ask).toHaveBeenCalledWith('Is he available?')
  })

  it('still tries the agent once when the health check ended in error', async () => {
    const { result, ask, rerender } = setup('waking')
    act(() => void result.current.submit('Is he available?'))
    rerender({ status: 'error' })
    await waitFor(() => expect(result.current.state).toBe('answer'))
    expect(ask).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['timeout', new AgentTimeoutError('slow')],
    ['network', new AgentNetworkError('down')],
    ['server', new AgentServerError(500)],
    ['response', new AgentResponseError('bad')],
  ])('shows an offline answer from the content on a %s error', async (_name, error) => {
    const { result } = setup('ready', vi.fn().mockRejectedValue(error))
    await act(async () => void result.current.submit('Is he available for freelance?'))
    expect(result.current).toMatchObject({ state: 'error', offline: true, steps: [] })
    expect(result.current.error).toBe('The agent did not answer.')
    expect(result.current.answer).toContain(portfolio.profile.availability)
  })

  it('tells the visitor to wait after a rate-limit error', async () => {
    const { result } = setup('ready', vi.fn().mockRejectedValue(new AgentRateLimitError('x')))
    await act(async () => void result.current.submit('hello'))
    expect(result.current.error).toBe('Too many questions. Try again in a minute.')
    expect(result.current.offline).toBe(true)
  })

  it('ignores a second question while one is loading', () => {
    const d = deferred()
    const { result, ask } = setup('ready', vi.fn(() => d.promise))
    act(() => void result.current.submit('first'))
    act(() => void result.current.submit('second'))
    expect(ask).toHaveBeenCalledTimes(1)
  })

  it('a new question replaces the previous result', async () => {
    const ask = vi
      .fn()
      .mockResolvedValueOnce(REPLY)
      .mockResolvedValueOnce({ answer: 'Second.', steps: ['Read the question'] })
    const { result } = setup('ready', ask)
    await act(async () => void result.current.submit('one'))
    await act(async () => void result.current.submit('two'))
    expect(result.current).toMatchObject({ answer: 'Second.', steps: ['Read the question'] })
  })
})
