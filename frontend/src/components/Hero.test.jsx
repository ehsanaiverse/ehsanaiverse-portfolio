import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Hero from './Hero.jsx'

const profile = { about: 'AI Engineer building agents.', availability: 'Open to freelance and remote work only.' }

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

  it.each([
    ['waking', /waking up.*minute/i],
    ['ready', /agent is online/i],
    ['error', /agent is offline/i],
  ])('announces the %s state in text, not colour alone', (status, text) => {
    render(<Hero profile={profile} status={status} />)
    expect(screen.getByRole('status')).toHaveTextContent(text)
  })
})
