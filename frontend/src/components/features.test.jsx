import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'
import { projectsForSkill } from '../data/skillProjects.js'
import portfolio from '../data/portfolio.json'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (q) => ({ matches: q.includes('reduced-motion'), media: q }))
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => vi.unstubAllGlobals())

describe('skill -> project mapping', () => {
  it('maps tagged skills and aliases to real projects', () => {
    const names = (skill) => projectsForSkill(skill, portfolio.projects).map((p) => p.name)
    expect(names('LangGraph')).toEqual(['CareerCopilot AI', 'Social Media Auto-Poster', 'AI Agent Platform'])
    expect(names('FastAPI')).toEqual(['CareerCopilot AI', 'AI Agent Platform', 'Blood-Coord'])
    expect(names('REST APIs')).toEqual(['CareerCopilot AI', 'AI Agent Platform', 'Blood-Coord'])
    expect(names('React')).toEqual(['Blood-Coord'])
    expect(names('Gemini')).toEqual(['DawaCheck Rx'])
  })

  it('returns empty for foundation skills with no featured project', () => {
    expect(projectsForSkill('ML Basics', portfolio.projects)).toEqual([])
    expect(projectsForSkill('Google ADK', portfolio.projects)).toEqual([])
  })
})

describe('skill highlight flow', () => {
  it('clicking LangGraph highlights matching cards and clear removes it', async () => {
    const user = userEvent.setup()
    render(<App />)
    const skillButtons = screen.getAllByRole('button', { name: /LangGraph/ })
    await user.click(skillButtons[0])
    expect(screen.getByRole('button', { name: 'Clear LangGraph highlight' })).toBeInTheDocument()
    expect(screen.getAllByText('uses LangGraph').length).toBeGreaterThanOrEqual(1)
    await user.click(screen.getByRole('button', { name: 'Clear LangGraph highlight' }))
    expect(screen.queryByText('uses LangGraph')).not.toBeInTheDocument()
  })

  it('foundation skill click shows a note instead of a dead click', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /ML Basics/ }))
    expect(screen.getByRole('status')).toHaveTextContent(/no featured project showcases it yet/)
  })
})

describe('case-study drawer', () => {
  it('opens from the card button with problem/built/outcome and Esc closes', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Open CareerCopilot AI case study' }))
    const drawer = screen.getByRole('dialog', { name: 'CareerCopilot AI case study' })
    expect(drawer).toHaveTextContent(/problem/)
    expect(drawer).toHaveTextContent(/what_i_built/)
    expect(drawer).toHaveTextContent(/known_trade_offs/)
    expect(drawer).toHaveTextContent(/in-memory store/)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'CareerCopilot AI case study' })).not.toBeInTheDocument()
  })

  it('DawaCheck drawer is built from summary/facts', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Show DawaCheck Rx' }))
    await user.click(screen.getByRole('button', { name: 'Open DawaCheck Rx case study' }))
    const drawer = screen.getByRole('dialog', { name: 'DawaCheck Rx case study' })
    expect(drawer).toHaveTextContent(/Prescription reader/)
    expect(drawer).toHaveTextContent(/Haripur Builders Hack Day/)
  })
})

describe('Ctrl+K command palette', () => {
  it('opens with Ctrl+K, filters, Enter runs, Esc closes', async () => {
    const user = userEvent.setup()
    render(<App />)
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
    const input = screen.getByLabelText('Type a command')
    expect(input).toBeInTheDocument()
    await user.type(input, 'resume')
    expect(screen.getByRole('option', { name: /Download Resume/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /Go to About/ })).not.toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByLabelText('Type a command')).not.toBeInTheDocument()
  })

  it('Ask eu-ai command opens the chat', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Open command palette' }))
    await user.type(screen.getByLabelText('Type a command'), 'ask')
    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog', { name: "Ask Ehsan's portfolio assistant" })).toBeInTheDocument()
    expect(screen.queryByLabelText('Type a command')).not.toBeInTheDocument()
  })
})
