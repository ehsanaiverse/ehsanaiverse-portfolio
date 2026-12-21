import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import AskDock from './AskDock.jsx'
import AgentChat from './AgentChat.jsx'
import { useAskAgent } from '../hooks/useAskAgent.js'
import { askAgent } from '../lib/api.js'
import portfolio from '../data/portfolio.json'

vi.mock('../lib/api.js', async (importOriginal) => ({ ...(await importOriginal()), askAgent: vi.fn() }))

let observers
beforeEach(() => {
  askAgent.mockReset()
  observers = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback) {
        this.callback = callback
        this.disconnect = vi.fn()
        observers.push(this)
      }
      observe() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

function Harness({ status = 'ready' }) {
  const agent = useAskAgent({ status })
  const [open, setOpen] = useState(false)
  return (
    <>
      <section id="hero">
        <AgentChat agent={agent} status={status} />
      </section>
      <AskDock agent={agent} status={status} open={open} onOpenChange={setOpen} />
    </>
  )
}

const heroLeaves = () => act(() => observers[0].callback([{ isIntersecting: false }]))
const button = () => screen.queryByRole('button', { name: 'Ask my agent' })

describe('AskDock', () => {
  it('shows no floating button while the hero is in view', () => {
    render(<Harness />)
    expect(button()).not.toBeInTheDocument()
  })

  it('shows a real button once the hero has scrolled out of view', () => {
    render(<Harness />)
    heroLeaves()
    expect(button()).toBeInTheDocument()
    expect(button()).toHaveAttribute('aria-expanded', 'false')
    expect(button()).toHaveAttribute('aria-haspopup', 'dialog')
  })

  it('opens a modal dialog with the chat and moves focus into it', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    const dialog = screen.getByRole('dialog', { name: 'Ask my agent' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByLabelText('Your question')).toBeInTheDocument()
    expect(within(dialog).getAllByRole('button', { name: portfolio.suggestedQuestions[0] })).toHaveLength(1)
    expect(dialog).toContainElement(document.activeElement)
    expect(button()).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes on Escape and returns focus to the floating button', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button()).toHaveFocus()
  })

  it('closes from its Close button', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button()).toHaveFocus()
  })

  it('keeps Tab inside the dialog', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 12; i++) {
      await user.tab()
      expect(dialog).toContainElement(document.activeElement)
    }
    await user.tab({ shift: true })
    expect(dialog).toContainElement(document.activeElement)
  })

  it('shares one chat state: an answer asked in the panel also shows in the hero card', async () => {
    askAgent.mockResolvedValue({ answer: 'One shared answer.', steps: ['Read the question'] })
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: portfolio.suggestedQuestions[0] }))
    await waitFor(() => expect(screen.getAllByText('One shared answer.')).toHaveLength(2))
    expect(askAgent).toHaveBeenCalledTimes(1)
  })

  it('adds no second status live region and no second heading while open', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2, name: 'Ask my agent anything about my work' })).toHaveLength(1)
  })

  it('uses no motion classes that ignore reduced-motion', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    heroLeaves()
    await user.click(button())
    const classes = [button(), screen.getByRole('dialog')].map((el) => el.className).join(' ')
    expect(classes).not.toMatch(/(^|\s)(transition|animate-)/)
  })
})
