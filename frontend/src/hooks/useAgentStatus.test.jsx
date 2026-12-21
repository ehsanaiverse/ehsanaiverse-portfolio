import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useAgentStatus } from './useAgentStatus.js'

afterEach(() => vi.unstubAllGlobals())

describe('useAgentStatus', () => {
  it('starts as waking while the health check is pending', () => {
    const { result } = renderHook(() => useAgentStatus(() => new Promise(() => {})))
    expect(result.current).toBe('waking')
  })

  it('becomes ready when the health check succeeds', async () => {
    const { result } = renderHook(() => useAgentStatus(() => Promise.resolve(true)))
    await waitFor(() => expect(result.current).toBe('ready'))
  })

  it('becomes error when the health check fails', async () => {
    const { result } = renderHook(() => useAgentStatus(() => Promise.resolve(false)))
    await waitFor(() => expect(result.current).toBe('error'))
  })

  it('uses the real warm-up call by default', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"status":"ok"}', { status: 200 })))
    const { result } = renderHook(() => useAgentStatus())
    await waitFor(() => expect(result.current).toBe('ready'))
  })
})
