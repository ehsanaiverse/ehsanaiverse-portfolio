import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// The inline script in index.html sets the theme before first paint.
// It must agree with useTheme, so run it for real.
const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8')
const match = html.match(/<script id="theme-init">([\s\S]*?)<\/script>/)

function run({ stored, dark }) {
  vi.stubGlobal('matchMedia', (q) => ({ matches: q === '(prefers-color-scheme: dark)' ? dark : false }))
  if (stored !== undefined) localStorage.setItem('theme', stored)
  new Function(match[1])()
}

afterEach(() => vi.unstubAllGlobals())

describe('index.html theme-init script', () => {
  it('exists, inline, before the app bundle', () => {
    expect(match).not.toBeNull()
    expect(html.indexOf('theme-init')).toBeLessThan(html.indexOf('/src/main.jsx'))
  })

  it('applies dark from a dark system preference', () => {
    run({ dark: true })
    expect(document.documentElement).toHaveClass('dark')
  })

  it('leaves light for a light system preference', () => {
    run({ dark: false })
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('lets the stored choice beat the system', () => {
    run({ stored: 'light', dark: true })
    expect(document.documentElement).not.toHaveClass('dark')
    document.documentElement.className = ''
    run({ stored: 'dark', dark: false })
    expect(document.documentElement).toHaveClass('dark')
  })

  it('does not throw when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(() => run({ dark: true })).not.toThrow()
    expect(document.documentElement).toHaveClass('dark')
    vi.restoreAllMocks()
  })
})
