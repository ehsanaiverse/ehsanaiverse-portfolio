import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AnswerPanel from './AnswerPanel.jsx'

const base = { question: 'Is he available?', answer: null, error: null, offline: false }

describe('AnswerPanel', () => {
  it('is quiet when idle, but keeps a polite live region ready', () => {
    const { container } = render(<AnswerPanel {...base} state="idle" />)
    const live = container.querySelector('[aria-live="polite"]')
    expect(live).toBeInTheDocument()
    expect(live).toBeEmptyDOMElement()
  })

  it('says the agent is waking, and that the question will be sent', () => {
    render(<AnswerPanel {...base} state="waking" />)
    expect(screen.getByText(/waking.*up to a minute.*send/i)).toBeInTheDocument()
  })

  it('says it is asking while loading', () => {
    render(<AnswerPanel {...base} state="loading" />)
    expect(screen.getByText('Asking the agent…')).toBeInTheDocument()
  })

  it('shows the question and the answer', () => {
    render(<AnswerPanel {...base} state="answer" answer="Yes, for freelance work." />)
    expect(screen.getByText('Is he available?')).toBeInTheDocument()
    expect(screen.getByText('Yes, for freelance work.')).toBeInTheDocument()
  })

  it('announces an error as an alert and labels the offline answer', () => {
    render(<AnswerPanel {...base} state="error" error="The agent did not answer." offline answer="Open for freelance." />)
    expect(screen.getByRole('alert')).toHaveTextContent('The agent did not answer.')
    expect(screen.getByText('Offline answer from my site notes. The agent did not answer.')).toBeInTheDocument()
    expect(screen.getByText('Open for freelance.')).toBeInTheDocument()
  })

  it('does not use role=status, which the page already uses for the agent status', () => {
    render(<AnswerPanel {...base} state="loading" />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the agent\'s markdown as plain text: no ** markers, bullets as •, line breaks kept', () => {
    const answer = 'Two projects:\n\n* **CareerCopilot AI** - live.\n* **Auto-Poster** - local.'
    const { container } = render(<AnswerPanel {...base} state="answer" answer={answer} />)
    const text = container.querySelector('[data-answer]')
    expect(text.textContent).toBe('Two projects:\n\n• CareerCopilot AI - live.\n• Auto-Poster - local.')
    expect(text).toHaveClass('whitespace-pre-line')
  })

  it('does not label a real answer as offline', () => {
    render(<AnswerPanel {...base} state="answer" answer="Yes." />)
    expect(screen.queryByText(/offline answer/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
