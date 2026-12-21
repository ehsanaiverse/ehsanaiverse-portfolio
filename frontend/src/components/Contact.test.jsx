import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contact, { buildMailtoHref } from './Contact.jsx'

const base = { name: 'Sara', email: 'sara@example.com', subject: '', message: 'Need a RAG assistant.' }

describe('contact brief builder', () => {
  it('composes a structured $ project_brief into the mailto body', () => {
    const href = buildMailtoHref('ehsanullah.contact@gmail.com', {
      ...base, projectType: 'RAG Assistant', timeline: '2-4 weeks', budget: '$500-$1,500',
    })
    const url = new URL(href)
    expect(url.protocol).toBe('mailto:')
    expect(url.searchParams.get('subject')).toBe('Project brief: RAG Assistant')
    const body = url.searchParams.get('body')
    expect(body).toContain('Need a RAG assistant.')
    expect(body).toContain('$ project_brief')
    expect(body).toContain('- type: RAG Assistant')
    expect(body).toContain('- timeline: 2-4 weeks')
    expect(body).toContain('- budget: $500-$1,500')
    expect(body).toContain('— Sara (sara@example.com)')
  })

  it('omits the brief block and keeps defaults when nothing is selected', () => {
    const url = new URL(buildMailtoHref('ehsanullah.contact@gmail.com', {
      ...base, projectType: '', timeline: '', budget: '',
    }))
    expect(url.searchParams.get('subject')).toBe('Portfolio enquiry')
    expect(url.searchParams.get('body')).not.toContain('project_brief')
  })

  it('a typed subject wins over the generated brief subject', () => {
    const url = new URL(buildMailtoHref('ehsanullah.contact@gmail.com', {
      ...base, subject: 'Hello', projectType: 'AI Agent', timeline: '', budget: '',
    }))
    expect(url.searchParams.get('subject')).toBe('Hello')
    expect(url.searchParams.get('body')).toContain('- type: AI Agent')
  })

  it('chips toggle with aria-pressed and selects offer the brief options', async () => {
    const user = userEvent.setup()
    render(<Contact profile={{ location: 'Haripur, Pakistan' }} email="ehsanullah.contact@gmail.com" />)
    const chip = screen.getByRole('button', { name: 'AI Agent' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
    for (const name of ['RAG Assistant', 'AI Automation', 'FastAPI Backend', 'Other']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    expect(screen.getByLabelText(/Timeline/)).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '2-4 weeks' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: '$500-$1,500' })).toBeInTheDocument()
    expect(screen.getByText(/nothing sends until you press send/i)).toBeInTheDocument()
  })
})
