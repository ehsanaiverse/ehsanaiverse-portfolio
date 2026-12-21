import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Hero from './Hero.jsx'

const profile = { about: 'AI Engineer building agents.', availability: 'Available for freelance and remote work.' }

describe('Hero', () => {
  it('has the h1 heading', () => {
    render(<Hero profile={profile} status="ready" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Ask my agent anything about my work' })).toBeInTheDocument()
  })

  it('shows the profile summary and availability', () => {
    render(<Hero profile={profile} status="ready" />)
    expect(screen.getByText(profile.about)).toBeInTheDocument()
    expect(screen.getByText(profile.availability)).toBeInTheDocument()
  })

  it('keeps the headline letter-spacing looser than tracking-tight', () => {
    render(<Hero profile={profile} status="ready" />)
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveClass('tracking-tight')
  })

  it('renders its children (the agent chat) after the status line', () => {
    render(
      <Hero profile={profile} status="ready">
        <p>chat goes here</p>
      </Hero>,
    )
    const status = screen.getByRole('status')
    const child = screen.getByText('chat goes here')
    expect(status.compareDocumentPosition(child) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it.each([
    ['waking', /waking up.*minute/i],
    ['ready', /agent is online/i],
    ['error', /agent is offline/i],
  ])('announces the %s state in text, not colour alone', (status, text) => {
    render(<Hero profile={profile} status={status} />)
    expect(screen.getByRole('status')).toHaveTextContent(text)
  })
})
