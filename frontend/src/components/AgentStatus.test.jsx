import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AgentStatus from './AgentStatus.jsx'

describe('AgentStatus', () => {
  it.each([
    ['waking', /waking up.*minute/i],
    ['ready', /agent is online/i],
    ['error', /agent is offline/i],
  ])('announces the %s state in text, not colour alone', (status, text) => {
    render(<AgentStatus status={status} />)
    expect(screen.getByRole('status')).toHaveTextContent(text)
  })

  it('is not a live region when told so, so the page keeps a single status', () => {
    render(<AgentStatus status="ready" live={false} />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByText(/agent is online/i)).toBeInTheDocument()
  })
})
