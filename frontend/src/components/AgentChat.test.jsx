import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AgentChat from './AgentChat.jsx'
import { useAskAgent } from '../hooks/useAskAgent.js'
import portfolio from '../data/portfolio.json'
import { askAgent, AgentNetworkError } from '../lib/api.js'

vi.mock('../lib/api.js', async (importOriginal) => ({ ...(await importOriginal()), askAgent: vi.fn() }))

const STEPS = [
  'Read the question',
  "Asked the language model, limited to Ehsan's knowledge base",
  'Evaluator checked numbers and names against the knowledge base: passed',
]
const first = portfolio.suggestedQuestions[0]

beforeEach(() => {
  askAgent.mockReset()
})

function Chat({ status, ...props }) {
  const agent = useAskAgent({ status })
  return <AgentChat agent={agent} status={status} {...props} />
}

const nodes = () => within(screen.getByRole('list', { name: 'Agent graph: which parts ran' })).getAllByRole('listitem')

describe('AgentChat', () => {
  it('offers the first three suggested questions from the content', () => {
    render(<Chat status="ready" />)
    for (const q of portfolio.suggestedQuestions.slice(0, 3)) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: portfolio.suggestedQuestions[3] })).not.toBeInTheDocument()
  })

  it.each(['waking', 'ready', 'error'])('shows the label, input and 3 suggestions while the agent is %s', (status) => {
    render(<Chat status={status} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Ask my agent anything about my work' })).toBeVisible()
    expect(screen.getByLabelText('Your question')).toBeEnabled()
    for (const q of portfolio.suggestedQuestions.slice(0, 3)) {
      expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    }
  })

  it('has the agent status inside the card, in text', () => {
    render(<Chat status="ready" />)
    expect(screen.getByRole('status')).toHaveTextContent(/agent is online/i)
  })

  it('does not show the graph or trace before any answer, only the ask box', () => {
    render(<Chat status="ready" />)
    expect(screen.queryByRole('list', { name: 'Agent graph: which parts ran' })).not.toBeInTheDocument()
    expect(screen.queryByText(/waiting/i)).not.toBeInTheDocument()
    expect(document.querySelector('[data-trace]')).toBeNull()
  })

  it('can hide its heading and its live status, for a second view of the same chat', () => {
    render(<Chat status="ready" heading={false} live={false} />)
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Your question')).toBeInTheDocument()
  })

  it('shows the answer, the lit nodes and the trace from the same real steps', async () => {
    askAgent.mockResolvedValue({ answer: 'Yes, he has.', steps: STEPS })
    const user = userEvent.setup()
    render(<Chat status="ready" />)
    await user.click(screen.getByRole('button', { name: first }))
    expect(await screen.findByText('Yes, he has.')).toBeInTheDocument()
    expect(askAgent).toHaveBeenCalledWith(first)
    for (const li of nodes()) expect(li).toHaveAttribute('data-state', 'active')
    const trace = within(screen.getByRole('list', { name: 'Agent trace' })).getAllByRole('listitem')
    expect(trace).toHaveLength(STEPS.length)
  })

  it('when the agent fails: alert and labelled offline answer, with no graph or trace', async () => {
    askAgent.mockRejectedValue(new AgentNetworkError('down'))
    const user = userEvent.setup()
    render(<Chat status="ready" />)
    await user.click(screen.getByRole('button', { name: portfolio.suggestedQuestions[2] }))
    expect(await screen.findByRole('alert')).toHaveTextContent('The agent did not answer.')
    expect(screen.getByText(/offline answer from my site notes/i)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(portfolio.profile.availability.replace('.', '\\.')))).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Agent graph: which parts ran' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-trace]')).toBeNull()
  })

  it('queues the question while waking and sends it once when the agent is ready', async () => {
    askAgent.mockResolvedValue({ answer: 'Queued answer.', steps: STEPS })
    const user = userEvent.setup()
    const { rerender } = render(<Chat status="waking" />)
    await user.click(screen.getByRole('button', { name: first }))
    expect(screen.getByText(/waking the agent/i)).toBeInTheDocument()
    expect(askAgent).not.toHaveBeenCalled()
    rerender(<Chat status="ready" />)
    await waitFor(() => expect(screen.getByText('Queued answer.')).toBeInTheDocument())
    expect(askAgent).toHaveBeenCalledTimes(1)
  })

  it('replaces the previous result with the next one', async () => {
    askAgent
      .mockResolvedValueOnce({ answer: 'First answer.', steps: STEPS })
      .mockResolvedValueOnce({ answer: 'Second answer.', steps: ['Read the question'] })
    const user = userEvent.setup()
    render(<Chat status="ready" />)
    await user.click(screen.getByRole('button', { name: first }))
    await screen.findByText('First answer.')
    await user.click(screen.getByRole('button', { name: portfolio.suggestedQuestions[1] }))
    await screen.findByText('Second answer.')
    expect(screen.queryByText('First answer.')).not.toBeInTheDocument()
    expect(nodes()[1]).toHaveAttribute('data-state', 'inactive')
  })
})
