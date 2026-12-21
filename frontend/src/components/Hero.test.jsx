import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Hero from './Hero.jsx'

const profile = {
  headline: 'I build AI agents that ship.',
  sub: 'Multi-agent systems, RAG pipelines and FastAPI backends.',
  availability: 'Available for freelance and remote work.',
}
const renderHero = () => render(<Hero profile={profile} email="me@example.com" onAsk={() => {}} />)

describe('Hero', () => {
  it('has the h1 heading', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1, name: profile.headline })).toBeInTheDocument()
  })

  it('shows the sub-line and availability', () => {
    renderHero()
    expect(screen.getByText(profile.sub)).toBeInTheDocument()
    expect(screen.getByText(profile.availability)).toBeInTheDocument()
  })

  it('has View work and Resume links, no email (email lives in Contact)', () => {
    renderHero()
    expect(screen.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '#work')
    expect(screen.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', '/resume.pdf')
    expect(screen.queryByRole('link', { name: 'Email me' })).not.toBeInTheDocument()
  })

  it('keeps the headline letter-spacing looser than tracking-tight', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveClass('tracking-tight')
  })

  it('is a full-width two-column hero with an agent workflow visual, no chat box', () => {
    renderHero()
    const section = screen.getByRole('region', { name: profile.headline })
    expect(section).toHaveAttribute('id', 'hero')
    expect(section.querySelector('.shell')).not.toBeNull()
    expect(within(section).getByRole('img', { name: /agent workflow/i })).toBeInTheDocument()
    expect(within(section).queryByLabelText('Your question')).not.toBeInTheDocument()
    expect(within(section).getByRole('button', { name: 'Ask my agent' })).toBeInTheDocument()
  })

  it('no longer carries the agent status line itself', () => {
    renderHero()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
