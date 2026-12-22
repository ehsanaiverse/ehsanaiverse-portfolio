import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

let resolveHealth
beforeEach(() => {
  // Reduced motion: preloader skips itself, typewriter/counters are static.
  vi.stubGlobal('matchMedia', (q) => ({ matches: q.includes('reduced-motion'), media: q }))
  vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => (resolveHealth = () => resolve(new Response('{"status":"ok"}'))))))
})
afterEach(() => vi.unstubAllGlobals())

describe('App shell (terminal redesign)', () => {
  it('has banner, main, contentinfo, one h1 with his name', () => {
    render(<App />)
    expect(screen.getByRole('banner')).toHaveTextContent('~/eu_')
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ehsan Ullah')
  })

  it('has the sections in order with numbered mono headers', () => {
    render(<App />)
    const ids = [...screen.getByRole('main').querySelectorAll(':scope > section')].map((s) => s.id)
    expect(ids).toEqual(['home', 'expertise', 'about', 'skills', 'projects', 'experience', 'achievements', 'contact'])
    expect(screen.getByText(/\[01\] \/\/ Core Expertise/)).toBeInTheDocument()
    expect(screen.getByText(/\[07\] \/\/ Contact/)).toBeInTheDocument()
  })

  it('primary nav links Home..Contact and every target exists', () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    const hrefs = within(nav).getAllByRole('link').map((l) => l.getAttribute('href'))
    expect(hrefs).toEqual(['#home', '#about', '#skills', '#projects', '#experience', '#achievements', '#contact'])
    for (const href of hrefs) expect(document.querySelector(href)).not.toBeNull()
  })

  it('hero has View My Work and Download Resume; no theme toggle anywhere', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /View My Work/ })).toHaveAttribute('href', '#projects')
    expect(screen.getByRole('link', { name: /Download Resume/ })).toHaveAttribute('href', 'https://raw.githubusercontent.com/ehsanaiverse/ehsanaiverse/main/Ehsan_Ullah_Resume.pdf')
    expect(screen.queryByRole('button', { name: /theme/i })).not.toBeInTheDocument()
    expect(screen.getByText(/open_to_work/)).toBeInTheDocument()
  })

  it('does not show held or excluded work', () => {
    render(<App />)
    const text = document.body.textContent.toLowerCase()
    for (const word of ['hamraaz', 'medibot', 'tiktok', 'crewai']) expect(text).not.toContain(word)
  })

  it('opens every external link in a new tab safely', () => {
    render(<App />)
    const external = screen.getAllByRole('link').filter((l) => /^https?:/.test(l.getAttribute('href')))
    expect(external.length).toBeGreaterThan(8)
    for (const link of external) {
      expect(link, link.href).toHaveAttribute('target', '_blank')
      expect(link, link.href).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('warms the agent on load; chat shows waking, then online, with chips', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(fetch.mock.calls.map((c) => c[0])).toContainEqual(expect.stringMatching(/\/api\/health$/))
    await user.click(screen.getByRole('button', { name: 'Open chat assistant' }))
    expect(screen.getByRole('dialog', { name: "Ask Ehsan's portfolio assistant" })).toBeInTheDocument()
    expect(screen.getByText((_, el) => el?.textContent === 'eu@portfolio:~$')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Who is Ehsan?' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open chat assistant' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Your question')).toBeInTheDocument()
    resolveHealth()
    expect(await screen.findByText(/agent is online/i)).toBeInTheDocument()
  })

  it('projects carousel has arrows, dots and the four featured projects', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByRole('button', { name: 'Next project' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Show Blood-Coord' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next project' }))
    expect(screen.getByText(/Showing Social Media Auto-Poster/)).toBeInTheDocument()
  })

  it('contact form is a mailto compose, never a fake send', () => {
    render(<App />)
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Message')).toBeInTheDocument()
    expect(screen.getByText(/nothing sends until you press send/i)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Test' } })
    expect(screen.getByLabelText('Name')).toHaveValue('Test')
  })
})
