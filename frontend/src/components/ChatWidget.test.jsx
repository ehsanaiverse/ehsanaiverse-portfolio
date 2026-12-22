import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ChatWidget from './ChatWidget.jsx'
import portfolio from '../data/portfolio.json'

const idleAgent = { state: 'idle', question: null, answer: null, offline: false, submit: vi.fn() }

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  // Reduced motion: typing delay collapses to 0.
  vi.stubGlobal('matchMedia', (q) => ({ matches: q.includes('reduced-motion'), media: q }))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function openChat(user) {
  await user.click(screen.getByRole('button', { name: 'Open chat assistant' }))
}

describe('ChatWidget (reference assistant)', () => {
  it('opening hides launcher, shows header/greeting/chips; X restores launcher', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ChatWidget agent={idleAgent} status="ready" data={portfolio} />)
    await openChat(user)
    expect(screen.queryByRole('button', { name: 'Open chat assistant' })).not.toBeInTheDocument()
    expect(screen.getByText(/assistant ready/)).toBeInTheDocument()
    expect(screen.getByText(/Hello\. I'm eu-ai/)).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Ask about Ehsan...')).toBeInTheDocument()
    expect(screen.getByText(/built with react \+ fastapi/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close chat' }))
    expect(screen.getByRole('button', { name: 'Open chat assistant' })).toBeInTheDocument()
  })

  it('chip tap answers locally with follow-up chips, old chips stay clickable', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ChatWidget agent={idleAgent} status="ready" data={portfolio} />)
    await openChat(user)
    await user.click(screen.getByRole('button', { name: 'Who is Ehsan?' }))
    await act(async () => { vi.advanceTimersByTime(10) })
    expect(await screen.findByText(/CGPA of 3\.85/)).toBeInTheDocument()
    // Initial row + follow-up row both present.
    expect(screen.getAllByRole('button', { name: 'Projects' }).length).toBeGreaterThanOrEqual(2)
    expect(idleAgent.submit).not.toHaveBeenCalled()
  })

  it('keyword free text answers locally without follow-ups; other text goes to agent', async () => {
    const agent = { ...idleAgent, submit: vi.fn() }
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ChatWidget agent={agent} status="ready" data={portfolio} />)
    await openChat(user)
    const input = screen.getByLabelText('Your question')
    await user.type(input, 'What is his CGPA?{Enter}')
    await act(async () => { vi.advanceTimersByTime(10) })
    expect(await screen.findByText('Education:')).toBeInTheDocument()
    expect(screen.getByText('CGPA 3.85 / 4.00')).toBeInTheDocument()
    expect(agent.submit).not.toHaveBeenCalled()
    await user.type(input, 'Tell me something unusual{Enter}')
    expect(agent.submit).toHaveBeenCalledWith('Tell me something unusual')
  })

  it('hides launcher + tooltip while footer is in view, panel stays usable', async () => {
    let ioCallback
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb) { ioCallback = cb }
      observe() {}
      unobserve() {}
      disconnect() {}
    })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(
      <>
        <footer data-testid="site-footer">footer</footer>
        <ChatWidget agent={idleAgent} status="ready" data={portfolio} />
      </>,
    )
    const launcher = screen.getByTestId('chat-launcher')
    expect(launcher).not.toHaveClass('opacity-0')

    // Footer scrolls into view: launcher fades out and is inert.
    await act(async () => { ioCallback([{ isIntersecting: true }]) })
    expect(launcher).toHaveClass('opacity-0', 'pointer-events-none')
    expect(launcher).toHaveAttribute('tabindex', '-1')

    // Scrolling back up restores it.
    await act(async () => { ioCallback([{ isIntersecting: false }]) })
    expect(launcher).not.toHaveClass('opacity-0')

    // Panel-open exception: open chat, footer enters, panel stays;
    // closing while in the footer keeps the launcher hidden.
    await openChat(user)
    await act(async () => { ioCallback([{ isIntersecting: true }]) })
    expect(screen.getByPlaceholderText('Ask about Ehsan...')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close chat' }))
    expect(screen.getByTestId('chat-launcher')).toHaveClass('opacity-0', 'pointer-events-none')
    await act(async () => { ioCallback([{ isIntersecting: false }]) })
    expect(screen.getByTestId('chat-launcher')).not.toHaveClass('opacity-0')
  })

  it('send button disabled when empty, enabled with text', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<ChatWidget agent={idleAgent} status="ready" data={portfolio} />)
    await openChat(user)
    expect(screen.getByRole('button', { name: 'Send question' })).toBeDisabled()
    await user.type(screen.getByLabelText('Your question'), 'hi')
    expect(screen.getByRole('button', { name: 'Send question' })).toBeEnabled()
  })
})
