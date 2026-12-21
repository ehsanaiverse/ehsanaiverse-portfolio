import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ExternalLink from './ExternalLink.jsx'

describe('ExternalLink', () => {
  it('opens in a new tab without leaking the opener', () => {
    render(<ExternalLink href="https://example.com/x">GitHub</ExternalLink>)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'https://example.com/x')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel').split(' ').sort()).toEqual(['noopener', 'noreferrer'])
  })

  it('says it opens in a new tab and starts its name with the visible text', () => {
    render(<ExternalLink href="https://example.com/x">GitHub</ExternalLink>)
    expect(screen.getByRole('link', { name: /^GitHub\s?\(opens in new tab\)$/ })).toBeInTheDocument()
  })

  it('adds the context, such as the project name, to the accessible name', () => {
    render(
      <ExternalLink href="https://example.com/x" context="CareerCopilot AI">
        Live
      </ExternalLink>,
    )
    expect(screen.getByRole('link', { name: /^Live\s?\(CareerCopilot AI, opens in new tab\)$/ })).toBeInTheDocument()
  })

  it('keeps the visible text free of a trailing space, so the underline stops at the word', () => {
    render(<ExternalLink href="https://example.com/x">GitHub</ExternalLink>)
    const link = screen.getByRole('link')
    const visible = [...link.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent)
    expect(visible).toEqual(['GitHub'])
  })

  it('passes a class name through', () => {
    render(
      <ExternalLink href="https://example.com/x" className="small">
        Facebook
      </ExternalLink>,
    )
    expect(screen.getByRole('link')).toHaveClass('small')
  })
})
