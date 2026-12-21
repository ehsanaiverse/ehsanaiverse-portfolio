import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import AgentGraph from './AgentGraph.jsx'

const FULL = [
  'Read the question',
  "Asked the language model, limited to Ehsan's knowledge base",
  'Evaluator checked numbers and names against the knowledge base: passed',
]

const items = () => within(screen.getByRole('list', { name: 'Agent graph: which parts ran' })).getAllByRole('listitem')

describe('AgentGraph', () => {
  it('lists exactly three nodes in order, and no Tools or Memory', () => {
    render(<AgentGraph steps={null} />)
    expect(items().map((li) => li.textContent)).toEqual([
      expect.stringContaining('Orchestrator'),
      expect.stringContaining('Knowledge'),
      expect.stringContaining('Evaluator'),
    ])
    expect(screen.queryByText(/tools|memory/i)).not.toBeInTheDocument()
  })

  it('invites a question before the first run, and marks nodes as waiting', () => {
    render(<AgentGraph steps={null} />)
    expect(screen.getByText('Ask a question to see which parts ran.')).toBeInTheDocument()
    for (const li of items()) expect(li).toHaveTextContent('Waiting')
  })

  it('says it is waiting for the agent while a question is pending, not to ask one', () => {
    render(<AgentGraph steps={null} pending />)
    expect(screen.getByText('Waiting for the agent to reply.')).toBeInTheDocument()
    expect(screen.queryByText('Ask a question to see which parts ran.')).not.toBeInTheDocument()
  })

  it('states what each node did in words, not colour alone', () => {
    render(<AgentGraph steps={FULL} />)
    const [orchestrator, knowledge, evaluator] = items()
    expect(orchestrator).toHaveTextContent('Read the question')
    expect(knowledge).toHaveTextContent('Answered from the knowledge base')
    expect(evaluator).toHaveTextContent('Passed')
    for (const li of items()) expect(li).toHaveAttribute('data-state', 'active')
  })

  it('says "Did not run" for nodes with no evidence', () => {
    render(<AgentGraph steps={['Read the question', "Question is about work that isn't Ehsan's: fixed reply, language model not called"]} />)
    const [orchestrator, knowledge, evaluator] = items()
    expect(orchestrator).toHaveAttribute('data-state', 'active')
    expect(knowledge).toHaveTextContent('Did not run')
    expect(evaluator).toHaveTextContent('Did not run')
  })

  it('lights nothing after a failure with no steps', () => {
    render(<AgentGraph steps={[]} />)
    for (const li of items()) {
      expect(li).toHaveAttribute('data-state', 'inactive')
      expect(li).toHaveTextContent('Did not run')
    }
  })

  it('hides the decorative glyphs from assistive technology', () => {
    const { container } = render(<AgentGraph steps={FULL} />)
    const glyphs = container.querySelectorAll('[data-glyph]')
    expect(glyphs.length).toBeGreaterThan(0)
    for (const glyph of glyphs) expect(glyph).toHaveAttribute('aria-hidden', 'true')
  })
})
