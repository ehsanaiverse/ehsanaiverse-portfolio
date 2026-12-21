import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar.jsx'

const links = [
  { id: 'work', label: 'Work' },
  { id: 'hackathon', label: 'Hackathon' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]
const setup = (props = {}) =>
  render(<Navbar name="Ehsan Ullah" theme="dark" onToggleTheme={vi.fn()} links={links} active={null} {...props} />)

describe('Navbar', () => {
  it('is a header with the name linking to the top and a Primary nav of anchor links', () => {
    setup()
    expect(screen.getByRole('banner')).toHaveTextContent('Ehsan Ullah')
    expect(screen.getByRole('link', { name: 'Ehsan Ullah' })).toHaveAttribute('href', '#hero')
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    for (const { id, label } of links) {
      expect(within(nav, label)).toHaveAttribute('href', `#${id}`)
    }
  })

  it('marks the active section with aria-current and no other', () => {
    setup({ active: 'about' })
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current')
  })

  it('has a Menu button that toggles aria-expanded and controls the nav list', async () => {
    const user = userEvent.setup()
    setup()
    const button = screen.getByRole('button', { name: 'Menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', screen.getByRole('list', { name: 'Sections' }).id)
    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await user.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes on Escape and returns focus to the button', async () => {
    const user = userEvent.setup()
    setup()
    const button = screen.getByRole('button', { name: 'Menu' })
    await user.click(button)
    await user.keyboard('{Escape}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveFocus()
  })

  it('closes after a link is chosen', async () => {
    const user = userEvent.setup()
    setup()
    const button = screen.getByRole('button', { name: 'Menu' })
    await user.click(button)
    await user.click(screen.getByRole('link', { name: 'Contact' }))
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps the theme toggle', async () => {
    const onToggleTheme = vi.fn()
    const user = userEvent.setup()
    setup({ onToggleTheme })
    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }))
    expect(onToggleTheme).toHaveBeenCalled()
  })
})

function within(nav, label) {
  return screen.getAllByRole('link', { name: label }).find((l) => nav.contains(l))
}
