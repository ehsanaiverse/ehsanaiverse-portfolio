import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ThemeToggle from './ThemeToggle.jsx'

describe('ThemeToggle', () => {
  it('names the theme it will switch to', () => {
    const { rerender } = render(<ThemeToggle theme="dark" onToggle={() => {}} />)
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
    rerender(<ThemeToggle theme="light" onToggle={() => {}} />)
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('calls onToggle on click and on keyboard activation', async () => {
    const user = userEvent.setup()
    let count = 0
    render(<ThemeToggle theme="dark" onToggle={() => count++} />)
    const button = screen.getByRole('button')
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(count).toBe(3)
  })
})
