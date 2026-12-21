import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import AgentTrace from './AgentTrace.jsx'

const STEPS = ['Read the question', "Asked the language model, limited to Ehsan's knowledge base", 'Evaluator checked numbers and names against the knowledge base: passed']

describe('AgentTrace', () => {
  it('renders nothing before a run', () => {
    const { container } = render(<AgentTrace steps={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows every real step verbatim, in order', () => {
    render(<AgentTrace steps={STEPS} />)
    const lines = within(screen.getByRole('list', { name: 'Agent trace' })).getAllByRole('listitem')
    expect(lines.map((li) => li.textContent.replace(/^\s*>\s*/, ''))).toEqual(STEPS)
  })

  it('uses the monospace font and wraps long lines', () => {
    render(<AgentTrace steps={STEPS} />)
    const trace = screen.getByRole('list', { name: 'Agent trace' })
    expect(trace.closest('[data-trace]')).toHaveClass('font-mono')
    expect(trace).toHaveClass('break-words')
  })

  it('says so when the agent did not run, instead of inventing a trace', () => {
    render(<AgentTrace steps={[]} />)
    expect(screen.getByText('The agent did not answer, so there is no trace.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Agent trace' })).not.toBeInTheDocument()
  })
})
