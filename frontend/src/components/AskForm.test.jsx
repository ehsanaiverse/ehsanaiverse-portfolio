import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AskForm from './AskForm.jsx'

const SUGGESTIONS = ['Has he built RAG systems?', 'Which projects use multiple agents?', 'Is he available for freelance, and for what?']

function setup(props = {}) {
  const onSubmit = vi.fn()
  render(<AskForm suggestions={SUGGESTIONS} onSubmit={onSubmit} busy={false} {...props} />)
  return { onSubmit, user: userEvent.setup() }
}

describe('AskForm', () => {
  it('has a labelled input limited to 500 characters, like the agent', () => {
    setup()
    expect(screen.getByLabelText('Your question')).toHaveAttribute('maxlength', '500')
  })

  it('shows the suggestions as buttons, in the given order', () => {
    setup()
    const names = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') || b.textContent)
    expect(names).toEqual(['Ask the agent', ...SUGGESTIONS])
  })

  it('submits a suggestion when it is clicked', async () => {
    const { onSubmit, user } = setup()
    await user.click(screen.getByRole('button', { name: SUGGESTIONS[1] }))
    expect(onSubmit).toHaveBeenCalledWith(SUGGESTIONS[1])
    expect(screen.getByLabelText('Your question')).toHaveValue(SUGGESTIONS[1])
  })

  it('submits typed text with Enter', async () => {
    const { onSubmit, user } = setup()
    await user.type(screen.getByLabelText('Your question'), 'What does he build?{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('What does he build?')
  })

  it('rejects an empty question inline and keeps focus on the input', async () => {
    const { onSubmit, user } = setup()
    const input = screen.getByLabelText('Your question')
    await user.click(screen.getByRole('button', { name: 'Ask the agent' }))
    expect(onSubmit).not.toHaveBeenCalled()
    const message = screen.getByText('Enter a question first.')
    expect(input).toHaveAttribute('aria-describedby', message.id)
    expect(input).toHaveFocus()
  })

  it('announces the empty-question message and marks the input invalid', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Ask the agent' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a question first.')
    expect(screen.getByLabelText('Your question')).toHaveAttribute('aria-invalid', 'true')
  })

  it('clears the inline message once the visitor types', async () => {
    const { user } = setup()
    const input = screen.getByLabelText('Your question')
    await user.click(screen.getByRole('button', { name: 'Ask the agent' }))
    await user.type(input, 'a')
    expect(screen.queryByText('Enter a question first.')).not.toBeInTheDocument()
    expect(input).not.toHaveAttribute('aria-describedby')
  })

  it('stays focusable and ignores submits while busy', async () => {
    const { onSubmit, user } = setup({ busy: true })
    const submit = screen.getByRole('button', { name: 'Ask the agent' })
    expect(submit).toHaveAttribute('aria-disabled', 'true')
    expect(submit).not.toBeDisabled()
    await user.type(screen.getByLabelText('Your question'), 'hello{Enter}')
    await user.click(submit)
    await user.click(screen.getByRole('button', { name: SUGGESTIONS[0] }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('tabs from the input to the submit button, then the suggestions', async () => {
    const { user } = setup()
    await user.tab()
    expect(screen.getByLabelText('Your question')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Ask the agent' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: SUGGESTIONS[0] })).toHaveFocus()
  })
})
