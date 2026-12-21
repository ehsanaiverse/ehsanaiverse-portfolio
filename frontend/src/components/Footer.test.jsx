import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Footer from './Footer.jsx'
import portfolio from '../data/portfolio.json'

const socials = [
  { platform: 'GitHub', handle: '@ehsanaiverse', url: 'https://github.com/example' },
  { platform: 'LinkedIn', handle: '@ehsanaiverse', url: 'https://linkedin.com/in/example' },
  { platform: 'Discord', handle: '@ehsanaiverse' },
]

describe('Footer', () => {
  it('links each social that has a confirmed url', () => {
    render(<Footer name="Ehsan Ullah" email="me@example.com" socials={socials} />)
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/example')
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', 'https://linkedin.com/in/example')
  })

  it('omits a social that has no url, such as Discord without an invite', () => {
    render(<Footer name="Ehsan Ullah" email="me@example.com" socials={socials} />)
    expect(screen.queryByText(/discord/i)).not.toBeInTheDocument()
  })

  it('links the email with mailto', () => {
    render(<Footer name="Ehsan Ullah" email="me@example.com" socials={[]} />)
    expect(screen.getByRole('link', { name: 'me@example.com' })).toHaveAttribute('href', 'mailto:me@example.com')
  })

  it('is a contentinfo landmark with a labelled social nav and a copyright line', () => {
    render(<Footer name="Ehsan Ullah" email="me@example.com" socials={socials} />)
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('navigation', { name: 'Social links' })).toBeInTheDocument()
    expect(footer).toHaveTextContent(`© ${new Date().getFullYear()} Ehsan Ullah`)
  })

  it('has no X or Twitter in the real content', () => {
    const platforms = portfolio.socials.map((s) => s.platform.toLowerCase())
    expect(platforms).not.toContain('x')
    expect(platforms).not.toContain('twitter')
  })
})
