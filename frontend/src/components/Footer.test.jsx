import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Footer from './Footer.jsx'
import portfolio from '../data/portfolio.json'

const socials = [
  { platform: 'GitHub', handle: '@ehsanaiverse', url: 'https://github.com/example' },
  { platform: 'LinkedIn', handle: '@ehsanaiverse', url: 'https://linkedin.com/in/example' },
  { platform: 'Discord', handle: '@ehsanaiverse' },
  { platform: 'Facebook', handle: '@ehsanaiverse', url: 'https://facebook.com/example', footerOnly: true },
]
const renderFooter = (props = {}) => render(<Footer name="Ehsan Ullah" socials={socials} {...props} />)

describe('Footer', () => {
  it('is a contentinfo landmark with the copyright line and a labelled social nav', () => {
    renderFooter()
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('navigation', { name: 'Social links' })).toBeInTheDocument()
    expect(footer).toHaveTextContent(`© ${new Date().getFullYear()} Ehsan Ullah`)
  })

  it('does not repeat the email from Contact', () => {
    renderFooter()
    expect(screen.queryByRole('link', { name: /mailto|@gmail/i })).not.toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).not.toHaveTextContent('@')
  })

  it('links each social that has a url as an icon link named after the platform, in a new tab', () => {
    renderFooter()
    for (const [name, href] of [['GitHub', 'https://github.com/example'], ['LinkedIn', 'https://linkedin.com/in/example'], ['Facebook', 'https://facebook.com/example']]) {
      const link = screen.getByRole('link', { name: new RegExp(`^${name}\\s?\\(opens in new tab\\)$`) })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(link.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    }
  })

  it('shows icons, not text labels', () => {
    renderFooter()
    const nav = screen.getByRole('navigation', { name: 'Social links' })
    for (const link of within(nav).getAllByRole('link')) {
      const visible = [...link.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim())
      expect(visible).toHaveLength(0)
    }
  })

  it('omits a social that has no url', () => {
    renderFooter()
    expect(screen.queryByText(/discord/i)).not.toBeInTheDocument()
  })

  it('has no X or Twitter in the real content', () => {
    const platforms = portfolio.socials.map((s) => s.platform.toLowerCase())
    expect(platforms).not.toContain('x')
    expect(platforms).not.toContain('twitter')
  })
})
