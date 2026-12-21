import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTheme } from './useTheme.js'

function systemPrefersDark(dark) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query) => ({
      matches: query === '(prefers-color-scheme: dark)' ? dark : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
}

const root = document.documentElement

afterEach(() => {
  vi.unstubAllGlobals()
  root.style.colorScheme = ''
})

describe('useTheme', () => {
  it('follows a dark system preference when nothing is stored', () => {
    systemPrefersDark(true)
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(root).toHaveClass('dark')
    expect(root.style.colorScheme).toBe('dark')
  })

  it('follows a light system preference when nothing is stored', () => {
    systemPrefersDark(false)
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
    expect(root).not.toHaveClass('dark')
    expect(root.style.colorScheme).toBe('light')
  })

  it('prefers the stored choice over the system', () => {
    systemPrefersDark(true)
    localStorage.setItem('theme', 'light')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
    expect(root).not.toHaveClass('dark')
  })

  it('ignores a stored value that is not dark or light', () => {
    systemPrefersDark(false)
    localStorage.setItem('theme', 'purple')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
  })

  it('does not store anything until the visitor chooses', () => {
    systemPrefersDark(true)
    renderHook(() => useTheme())
    expect(localStorage.getItem('theme')).toBeNull()
  })

  it('toggles, updates the class and stores the choice', () => {
    systemPrefersDark(true)
    const { result } = renderHook(() => useTheme())

    act(() => result.current.toggle())

    expect(result.current.theme).toBe('light')
    expect(root).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')

    act(() => result.current.toggle())

    expect(result.current.theme).toBe('dark')
    expect(root).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it('still works when localStorage throws', () => {
    systemPrefersDark(true)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { result } = renderHook(() => useTheme())
    expect(() => act(() => result.current.toggle())).not.toThrow()
    expect(result.current.theme).toBe('light')
    vi.restoreAllMocks()
  })
})
