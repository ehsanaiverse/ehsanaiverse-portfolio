import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import About from './About.jsx'
import portfolio from '../data/portfolio.json'

describe('About', () => {
  it('is the #about section with the bio, education, services and approach', () => {
    render(<About profile={portfolio.profile} />)
    const section = screen.getByRole('region', { name: 'About' })
    expect(section).toHaveAttribute('id', 'about')
    expect(within(section).getByText(portfolio.profile.about)).toBeInTheDocument()
    expect(within(section).getByText(portfolio.profile.education)).toBeInTheDocument()
    for (const item of [...portfolio.profile.services, ...portfolio.profile.approach]) {
      expect(within(section).getByText(item)).toBeInTheDocument()
    }
  })

  it('does not repeat the availability line shown in the hero', () => {
    render(<About profile={portfolio.profile} />)
    expect(screen.queryByText(portfolio.profile.availability)).not.toBeInTheDocument()
  })
})
