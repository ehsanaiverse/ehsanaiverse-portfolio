import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import GitHubStats from './GitHubStats.jsx'

const payload = { public_repos: 63, followers: 4, following: 2, created_at: '2024-07-07T06:58:27Z' }

beforeEach(() => {
  sessionStorage.clear()
  // Reduced motion: count-up renders the final value immediately.
  vi.stubGlobal('matchMedia', (q) => ({ matches: q.includes('reduced-motion'), media: q }))
})
afterEach(() => vi.unstubAllGlobals())

describe('GitHubStats', () => {
  it('renders live numbers from the public API and caches them', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response(JSON.stringify(payload))))
    vi.stubGlobal('fetch', fetchMock)
    const { container } = render(<GitHubStats />)
    expect(await screen.findByText(/public repos/)).toBeInTheDocument()
    await waitFor(() => expect(container.textContent).toContain('63 public repos'))
    expect(container.textContent).not.toContain('followers')
    expect(container.textContent).not.toContain('following')
    expect(container.textContent).toContain('on GitHub since 2024')
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.github.com/users/ehsanaiverse')
    const cached = JSON.parse(sessionStorage.getItem('eu-github-stats')).data
    expect(cached).toEqual({ repos: 63, since: 2024 })
  })

  it('uses the session cache without fetching again', async () => {
    sessionStorage.setItem('eu-github-stats', JSON.stringify({
      ts: Date.now(), data: { repos: 63, since: 2024 },
    }))
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { container } = render(<GitHubStats />)
    expect(container.textContent).toContain('public repos')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('falls back to a plain profile link on failure, never fake numbers', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    const { container } = render(<GitHubStats />)
    const link = await screen.findByRole('link', { name: /github\.com\/ehsanaiverse/ })
    expect(link).toHaveAttribute('href', 'https://github.com/ehsanaiverse')
    expect(container.textContent).not.toContain('public repos')
    expect(container.textContent).not.toMatch(/\b0\b/)
  })

  it('falls back on a rate-limited (403) response too', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 403 }))))
    render(<GitHubStats />)
    expect(await screen.findByRole('link', { name: /github\.com\/ehsanaiverse/ })).toBeInTheDocument()
  })
})
