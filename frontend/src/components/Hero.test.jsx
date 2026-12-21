import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Hero from './Hero.jsx'

const profile = {
  headline: 'I build AI agents that ship.',
  sub: 'Multi-agent systems, RAG pipelines and FastAPI backends.',
  availability: 'Available for freelance and remote work.',
}
const renderHero = (children) => render(<Hero profile={profile} email="me@example.com">{children}</Hero>)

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

  it('has a View work link to #work and an Email me link', () => {
    renderHero()
    expect(screen.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '#work')
    expect(screen.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:me@example.com')
  })

  it('keeps the headline letter-spacing looser than tracking-tight', () => {
    renderHero()
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveClass('tracking-tight')
  })

  it('puts the children (the agent card) in a second column from 1024px', () => {
    renderHero(<p>chat goes here</p>)
    const section = screen.getByRole('region', { name: profile.headline })
    expect(section).toHaveAttribute('id', 'hero')
    expect(section.firstElementChild).toHaveClass('lg:grid', 'lg:grid-cols-2')
    expect(within(section).getByText('chat goes here')).toBeInTheDocument()
  })

  it('no longer carries the agent status line itself', () => {
    renderHero()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
