import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { contrast } from './test/contrast.js'

const SRC = join(process.cwd(), 'src')
const read = (rel) => readFileSync(join(SRC, rel), 'utf8')
const css = read('index.css')
const fonts = read('fonts.css')

function tokens() {
  const block = css.match(/:root\s*\{([^}]*)\}/)
  if (!block) throw new Error('No :root block in index.css')
  return Object.fromEntries(
    [...block[1].matchAll(/--c-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2].toUpperCase()]),
  )
}
const theme = tokens()

// [foreground, background, minimum ratio]. 4.5 for text, 3 for UI components.
const pairs = [
  ['fg', 'bg', 4.5], ['fg', 'surface', 4.5], ['fg', 'raised', 4.5],
  ['muted', 'bg', 4.5], ['muted', 'surface', 4.5],
  ['link', 'bg', 4.5], ['link', 'surface', 4.5],
  ['accent-fg', 'accent', 4.5],
  ['focus', 'bg', 3], ['focus', 'surface', 3],
  ['edge', 'bg', 3], ['edge', 'surface', 3],
  ['mark', 'bg', 3], ['live', 'bg', 3], ['live', 'surface', 3],
]

describe('design tokens (dark terminal theme, no toggle)', () => {
  it('uses the brand palette: gray surfaces, silver text, yellow accent', () => {
    expect(theme.surface).toBe('#2B2D31')
    expect(theme.fg).toBe('#D9DADC')
    expect(theme.accent).toBe('#FFC93C')
    expect(theme.link).toBe('#FFC93C')
  })
  for (const [fg, bg, min] of pairs) {
    it(`${fg} on ${bg} is at least ${min}:1`, () => {
      const ratio = contrast(theme[fg], theme[bg])
      expect(ratio, `${theme[fg]} on ${theme[bg]} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(min)
    })
  }
})

describe('fonts', () => {
  it('declares Inter Tight, Inter and JetBrains Mono, latin only, with swap', () => {
    for (const family of ['Inter Tight Variable', 'Inter Variable', 'JetBrains Mono Variable']) {
      expect(fonts).toContain(`font-family: '${family}'`)
    }
    expect(fonts.match(/@font-face/g) ?? []).toHaveLength(3)
    expect(fonts.match(/font-display:\s*swap/g)).toHaveLength(3)
    expect(fonts).not.toMatch(/latin-ext|cyrillic|greek|vietnamese/)
  })
  it('maps mono to headings/labels and Inter to body', () => {
    expect(css).toMatch(/--font-heading:[^;]*JetBrains Mono Variable/)
    expect(css).toMatch(/--font-sans:[^;]*Inter Variable/)
    expect(css).toMatch(/--font-mono:[^;]*JetBrains Mono Variable/)
  })
})

describe('accessibility and style rules', () => {
  it('turns motion off under prefers-reduced-motion', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/)
  })
  it('shows a visible focus ring', () => {
    expect(css).toMatch(/:focus-visible/)
  })
  it('has no particles, neon or lime in source (typewriter is now by design)', () => {
    const files = []
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        const full = join(dir, name)
        if (statSync(full).isDirectory()) walk(full)
        else if (/\.(css|jsx?|html)$/.test(name) && !/\.test\./.test(name)) files.push(full)
      }
    }
    walk(SRC)
    const banned = /particle|neon|\blime\b/i
    for (const file of files) {
      if (file.endsWith('contrast.js')) continue
      expect(readFileSync(file, 'utf8'), file).not.toMatch(banned)
    }
  })
})
