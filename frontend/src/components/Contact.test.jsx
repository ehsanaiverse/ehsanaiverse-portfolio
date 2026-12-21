import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Contact from './Contact.jsx'
import portfolio from '../data/portfolio.json'

const renderContact = () => render(<Contact email={portfolio.contact.email} socials={portfolio.socials} />)

describe('Contact', () => {
  it('is the #contact section with an h2', () => {
    renderContact()
    const section = screen.getByRole('region', { name: 'Contact' })
    expect(section).toHaveAttribute('id', 'contact')
    expect(within(section).getByRole('heading', { level: 2, name: 'Contact' })).toBeInTheDocument()
  })

  it('has a mailto link and no form', () => {
    renderContact()
    expect(screen.getByRole('link', { name: 'ehsanullah.contact@gmail.com' })).toHaveAttribute('href', 'mailto:ehsanullah.contact@gmail.com')
    expect(document.querySelector('form')).toBeNull()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('links GitHub, LinkedIn, Instagram and Discord in a new tab, and not Hugging Face', () => {
    renderContact()
    const expected = {
      GitHub: 'https://github.com/ehsanaiverse',
      LinkedIn: 'https://www.linkedin.com/in/ehsanaiverse',
      Instagram: 'https://www.instagram.com/ehsanaiverse',
      Discord: 'https://discord.com/users/1450082729881505824',
    }
    expect(screen.queryByRole('link', { name: /hugging face/i })).not.toBeInTheDocument()
    for (const [platform, href] of Object.entries(expected)) {
      const link = screen.getByRole('link', { name: new RegExp(`^${platform}\\s?\\(opens in new tab\\)$`) })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })

  it('leaves Facebook to the footer and has no X', () => {
    renderContact()
    expect(screen.queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^(x|twitter)\b/i })).not.toBeInTheDocument()
  })
})
