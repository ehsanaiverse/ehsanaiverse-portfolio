import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

let resolveHealth
beforeEach(() => {
  vi.stubGlobal('matchMedia', (q) => ({ matches: q === '(prefers-color-scheme: dark)', media: q }))
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise((resolve) => (resolveHealth = () => resolve(new Response('{"status":"ok"}'))))),
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('App shell', () => {
  it('puts a skip link first in the tab order, pointing at main', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.tab()
    const skip = screen.getByRole('link', { name: 'Skip to main content' })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', '#main')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main')
  })

  it('has banner, main and contentinfo landmarks and one h1', () => {
    render(<App />)
    expect(screen.getByRole('banner')).toHaveTextContent('Ehsan Ullah')
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it('warms the agent on load and shows waking, then online', async () => {
    render(<App />)
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/health$/)
    expect(screen.getByRole('status')).toHaveTextContent(/waking up/i)

    resolveHealth()
    expect(await screen.findByText(/agent is online/i)).toBeInTheDocument()
  })

  it('shows the agreed availability copy and the ask box, with one status line', () => {
    render(<App />)
    expect(screen.getByText('Available for freelance and remote work.')).toBeInTheDocument()
    expect(screen.getByLabelText('Your question')).toBeInTheDocument()
    expect(screen.getAllByRole('status')).toHaveLength(1)
  })

  it('toggles the theme from the header', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(document.documentElement).toHaveClass('dark')
    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
