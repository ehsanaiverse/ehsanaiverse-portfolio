import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useActiveSection } from './useActiveSection.js'

let observers
beforeEach(() => {
  observers = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback, options) {
        this.callback = callback
        this.options = options
        this.observed = []
        this.disconnect = vi.fn()
        observers.push(this)
      }
      observe(el) {
        this.observed.push(el.id)
      }
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

function Probe({ ids }) {
  const active = useActiveSection(ids)
  return <p data-testid="active">{active ?? 'none'}</p>
}

function renderWithSections(ids = ['work', 'about']) {
  return render(
    <>
      {ids.map((id) => (
        <section key={id} id={id} />
      ))}
      <Probe ids={ids} />
    </>,
  )
}

describe('useActiveSection', () => {
  it('starts with no active section and observes each section', () => {
    renderWithSections()
    expect(screen.getByTestId('active')).toHaveTextContent('none')
    expect(observers[0].observed).toEqual(['work', 'about'])
  })

  it('uses a band below the sticky header, over the upper half of the viewport', () => {
    renderWithSections()
    expect(observers[0].options.rootMargin).toBe('-80px 0px -45% 0px')
  })

  it('activates the section that crosses the band', () => {
    renderWithSections()
    act(() => observers[0].callback([{ target: { id: 'about' }, isIntersecting: true }]))
    expect(screen.getByTestId('active')).toHaveTextContent('about')
  })

  it('prefers the lowest section in the page when two are in the band', () => {
    renderWithSections()
    act(() =>
      observers[0].callback([
        { target: { id: 'about' }, isIntersecting: true },
        { target: { id: 'work' }, isIntersecting: true },
      ]),
    )
    expect(screen.getByTestId('active')).toHaveTextContent('about')
  })

  it('falls back to the earlier section when the later one leaves the band', () => {
    renderWithSections()
    act(() =>
      observers[0].callback([
        { target: { id: 'work' }, isIntersecting: true },
        { target: { id: 'about' }, isIntersecting: true },
      ]),
    )
    act(() => observers[0].callback([{ target: { id: 'about' }, isIntersecting: false }]))
    expect(screen.getByTestId('active')).toHaveTextContent('work')
  })

  it('clears the highlight when no tracked section is in the band, such as back at the hero', () => {
    renderWithSections()
    act(() => observers[0].callback([{ target: { id: 'work' }, isIntersecting: true }]))
    act(() => observers[0].callback([{ target: { id: 'work' }, isIntersecting: false }]))
    expect(screen.getByTestId('active')).toHaveTextContent('none')
  })

  it('skips ids missing from the page and disconnects on unmount', () => {
    const { unmount } = renderWithSections(['work'])
    unmount()
    expect(observers[0].disconnect).toHaveBeenCalled()
    render(<Probe ids={['nope']} />)
    expect(screen.getByTestId('active')).toHaveTextContent('none')
  })
})
