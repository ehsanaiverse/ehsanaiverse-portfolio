import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Footer } from './Chrome.jsx'
import portfolio from '../data/portfolio.json'

const links = [
  { id: 'about', label: 'About' }, { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' }, { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]
const renderFooter = (props = {}) => render(
  <Footer profile={portfolio.profile} socials={portfolio.socials}
    email={portfolio.contact.email} links={links} agentStatus="ready" {...props} />,
)

describe('Footer', () => {
  it('shows brand logo icons, no Discord and no Hugging Face', () => {
    const { container } = renderFooter()
    for (const name of ['GitHub', 'LinkedIn', 'Instagram', 'Facebook', 'Email']) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0)
    }
    expect(container.textContent).not.toMatch(/Discord|Hugging Face/)
    // Real SVG brand glyphs, not text initials like GH/in/IG.
    expect(container.querySelectorAll('svg').length).toBe(5)
    expect(container.textContent).not.toMatch(/\bGH\b|\bIG\b|\bDC\b/)
  })

  it('renders hire CTA, live PKT clock and agent status', () => {
    renderFooter()
    expect(screen.getByText('$ ./hire-ehsan --start')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Start a project/ })).toHaveAttribute('href', '#contact')
    expect(screen.getByTestId('footer-clock').textContent).toMatch(/^\d{2}:\d{2} PKT$/)
    expect(screen.getByText('online')).toBeInTheDocument()
    expect(screen.getByText('Haripur, Pakistan')).toBeInTheDocument()
  })

  it('ends right after the bottom bar, no excess empty padding below', () => {
    const { container } = renderFooter()
    expect(container.querySelector('[data-testid="site-footer"]')).not.toBeNull()
    expect(container.innerHTML).not.toMatch(/pb-44|pb-40/)
    expect(screen.getByRole('button', { name: /back to top/ })).toBeInTheDocument()
  })

  it('back to top smooth-scrolls to the top', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)
    renderFooter()
    fireEvent.click(screen.getByRole('button', { name: /back to top/ }))
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    vi.unstubAllGlobals()
  })
})
