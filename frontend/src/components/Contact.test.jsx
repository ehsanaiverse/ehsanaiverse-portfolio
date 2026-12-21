import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Contact from './Contact.jsx'
import portfolio from '../data/portfolio.json'

const renderContact = () => render(<Contact email={portfolio.contact.email} />)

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

  it('does not repeat socials (they live in hero and footer)', () => {
    renderContact()
    for (const platform of ['GitHub', 'LinkedIn', 'Instagram', 'Hugging Face', 'Discord']) {
      expect(screen.queryByRole('link', { name: new RegExp(platform, 'i') })).not.toBeInTheDocument()
    }
    expect(screen.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:ehsanullah.contact@gmail.com')
  })

  it('leaves Facebook to the footer and has no X', () => {
    renderContact()
    expect(screen.queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^(x|twitter)\b/i })).not.toBeInTheDocument()
  })
})
