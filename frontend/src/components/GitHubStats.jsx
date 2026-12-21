import { useEffect, useState } from 'react'
import { useCountUp } from '../hooks/useCountUp.js'

// Live public GitHub numbers (no token). Cached in sessionStorage for an
// hour to stay well under the unauthenticated rate limit. On any failure
// the strip degrades to a plain profile link — never fake or zero numbers.
const API_URL = 'https://api.github.com/users/ehsanaiverse'
const PROFILE_URL = 'https://github.com/ehsanaiverse'
const CACHE_KEY = 'eu-github-stats'
const CACHE_TTL_MS = 60 * 60 * 1000

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { ts, data } = JSON.parse(raw)
    if (!data || Date.now() - ts > CACHE_TTL_MS) return null
    return data
  } catch {
    return null
  }
}

function writeCache(data) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch {
    // Private mode etc. — stats still render, just uncached.
  }
}

function parseStats(json) {
  const { public_repos: repos, followers, following, created_at: createdAt } = json ?? {}
  if (![repos, followers, following].every((n) => Number.isFinite(n))) return null
  const since = createdAt ? new Date(createdAt).getFullYear() : null
  return { repos, followers, following, since: Number.isFinite(since) ? since : null }
}

function Count({ value }) {
  const { ref, display } = useCountUp(value)
  return <span ref={ref} className="font-bold text-accent">{display}</span>
}

export default function GitHubStats() {
  const [state, setState] = useState(() => {
    const cached = readCache()
    return cached ? { status: 'ok', data: cached } : { status: 'loading' }
  })

  useEffect(() => {
    if (state.status === 'ok') return undefined
    const controller = new AbortController()
    fetch(API_URL, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`)
        return res.json()
      })
      .then((json) => {
        const data = parseStats(json)
        if (!data) throw new Error('Unexpected GitHub API shape')
        writeCache(data)
        setState({ status: 'ok', data })
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error' })
      })
    return () => controller.abort()
    // Runs once on mount; cached state skips the fetch entirely.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line py-5 font-mono text-sm text-muted">
      <span aria-hidden="true"><span className="text-accent">$</span> github --stats</span>
      {state.status === 'loading' && <span>loading…</span>}
      {state.status === 'error' && (
        <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="transition hover:text-accent">
          github.com/ehsanaiverse →
        </a>
      )}
      {state.status === 'ok' && (
        <>
          <span><Count value={state.data.repos} /> public repos</span>
          <span><Count value={state.data.followers} /> followers</span>
          <span><Count value={state.data.following} /> following</span>
          {state.data.since && <span>on GitHub since <span className="font-bold text-accent">{state.data.since}</span></span>}
          <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="transition hover:text-accent">
            @ehsanaiverse →
          </a>
        </>
      )}
    </div>
  )
}
