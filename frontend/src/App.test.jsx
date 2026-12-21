import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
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

  it('warms the agent on load; chat panel shows waking, then online', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/health$/)
    await user.click(screen.getByRole('button', { name: 'Open chat assistant' }))
    expect(screen.getByRole('status')).toHaveTextContent(/waking up/i)
    resolveHealth()
    expect(await screen.findByText(/agent is online/i)).toBeInTheDocument()
  })

  it('shows the agreed availability copy; ask box lives in the chat panel', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByText('Available for freelance and remote work.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Your question')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ask my agent' }))
    expect(screen.getByLabelText('Your question')).toBeInTheDocument()
    expect(screen.getAllByRole('status')).toHaveLength(1)
  })

  it('has the sections in order: hero, work, journey, hackathon, about, contact', () => {
    render(<App />)
    const ids = [...screen.getByRole('main').querySelectorAll(':scope > section')].map((s) => s.id)
    expect(ids).toEqual(['hero', 'work', 'journey', 'hackathon', 'about', 'contact'])
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Selected work',
      'Journey',
      'Hackathon',
      'About',
      'Contact',
    ])
  })

  it('has a primary nav that links to every section after the hero', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    const hrefs = within(nav).getAllByRole('link').map((l) => l.getAttribute('href'))
    expect(hrefs).toEqual(['#work', '#journey', '#hackathon', '#about', '#contact'])
    for (const href of hrefs) expect(document.querySelector(href)).not.toBeNull()
  })

  it('opens every external link in a new tab safely', () => {
    render(<App />)
    const external = screen.getAllByRole('link').filter((l) => /^https?:/.test(l.getAttribute('href')))
    expect(external.length).toBeGreaterThan(10)
    for (const link of external) {
      expect(link, link.href).toHaveAttribute('target', '_blank')
      expect(link, link.href).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('does not show held or excluded work', () => {
    render(<App />)
    const text = document.body.textContent.toLowerCase()
    for (const word of ['hamraaz', 'medibot', 'tiktok', 'swarm']) expect(text).not.toContain(word)
  })

  it('has a floating chat button and hero CTA, one chat panel when opened', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByRole('button', { name: 'Open chat assistant' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Open chat assistant' }))
    expect(screen.getByRole('dialog', { name: 'Ask my agent' })).toBeInTheDocument()
    expect(screen.getAllByLabelText('Your question')).toHaveLength(1)
  })

  it('has hero buttons View work and Resume; email lives in Contact only', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '#work')
    expect(screen.getAllByRole('link', { name: 'Resume' }).length).toBeGreaterThanOrEqual(2)
    expect(screen.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:ehsanullah.contact@gmail.com')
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
