import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useOutOfView } from './useOutOfView.js'

let observers
beforeEach(() => {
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

function Probe() {
  return <p data-testid="out">{String(useOutOfView('hero'))}</p>
}

describe('useOutOfView', () => {
  it('is false until the element has been seen leaving the viewport', () => {
    render(
      <>
        <section id="hero" />
        <Probe />
      </>,
    )
    expect(screen.getByTestId('out')).toHaveTextContent('false')
    act(() => observers[0].callback([{ isIntersecting: true }]))
    expect(screen.getByTestId('out')).toHaveTextContent('false')
    act(() => observers[0].callback([{ isIntersecting: false }]))
    expect(screen.getByTestId('out')).toHaveTextContent('true')
    act(() => observers[0].callback([{ isIntersecting: true }]))
    expect(screen.getByTestId('out')).toHaveTextContent('false')
  })

  it('stays false when the element does not exist, and disconnects on unmount', () => {
    const { unmount } = render(<Probe />)
    expect(screen.getByTestId('out')).toHaveTextContent('false')
    expect(observers).toHaveLength(0)
    unmount()
    const r = render(
      <>
        <section id="hero" />
        <Probe />
      </>,
    )
    r.unmount()
    expect(observers[0].disconnect).toHaveBeenCalled()
  })
})
