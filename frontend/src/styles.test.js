import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { contrast } from './test/contrast.js'

const SRC = join(process.cwd(), 'src')
const read = (rel) => readFileSync(join(SRC, rel), 'utf8')
const css = read('index.css')
const fonts = read('fonts.css')

function tokens(selector) {
  const block = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`))
  if (!block) throw new Error(`No ${selector} block in index.css`)
  return Object.fromEntries(
    [...block[1].matchAll(/--c-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2].toUpperCase()]),
  )
}

const themes = { light: tokens(':root'), dark: tokens('\\.dark') }

// [foreground, background, minimum ratio]. 4.5 for text, 3 for UI components.
const pairs = [
  ['fg', 'bg', 4.5],
  ['fg', 'surface', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface', 4.5],
  ['link', 'bg', 4.5],
  ['accent-fg', 'accent', 4.5],
  ['focus', 'bg', 3],
  ['focus', 'surface', 3],
  ['edge', 'bg', 3],
  ['edge', 'surface', 3],
  ['mark', 'bg', 3],
]

describe('design tokens', () => {
  it('uses the brand palette: gray, silver and yellow', () => {
    expect(themes.dark.bg).toBe('#2B2D31')
    expect(themes.dark.fg).toBe('#D9DADC')
    expect(themes.dark.accent).toBe('#FFC93C')
    expect(themes.light.accent).toBe('#FFC93C')
    expect(themes.light.fg).toBe('#2B2D31')
  })

  it('defines the same tokens in both themes', () => {
    expect(Object.keys(themes.light).sort()).toEqual(Object.keys(themes.dark).sort())
    for (const [fg, bg] of pairs) {
      expect(themes.light).toHaveProperty(fg)
      expect(themes.light).toHaveProperty(bg)
    }
  })

  for (const theme of ['light', 'dark']) {
    for (const [fg, bg, min] of pairs) {
      it(`${theme}: ${fg} on ${bg} is at least ${min}:1`, () => {
        const ratio = contrast(themes[theme][fg], themes[theme][bg])
        expect(ratio, `${themes[theme][fg]} on ${themes[theme][bg]} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(min)
      })
    }
  }

  it('keeps yellow as the only accent colour', () => {
    expect(themes.light.accent).toBe('#FFC93C')
    expect(themes.dark.accent).toBe('#FFC93C')
    expect(themes.dark.link).toBe('#FFC93C')
  })
})

describe('fonts', () => {
  it('declares Inter Tight, Inter and JetBrains Mono, latin only, with swap', () => {
    for (const family of ['Inter Tight Variable', 'Inter Variable', 'JetBrains Mono Variable']) {
      expect(fonts).toContain(`font-family: '${family}'`)
    }
    const faces = fonts.match(/@font-face/g) ?? []
    expect(faces).toHaveLength(3)
    expect(fonts.match(/font-display:\s*swap/g)).toHaveLength(3)
    expect(fonts.match(/-latin-wght-normal\.woff2/g)).toHaveLength(3)
    expect(fonts).not.toMatch(/latin-ext|cyrillic|greek|vietnamese/)
  })

  it('maps them to Tailwind theme tokens', () => {
    expect(css).toMatch(/--font-heading:[^;]*Inter Tight Variable/)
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

  it('has no gradients, particles, typing effects or neon colours in source', () => {
    const files = []
    const walk = (dir) => {
      for (const name of readdirSync(dir)) {
        const full = join(dir, name)
        if (statSync(full).isDirectory()) walk(full)
        else if (/\.(css|jsx?|html)$/.test(name) && !/\.test\./.test(name)) files.push(full)
      }
    }
    walk(SRC)
    const banned = /gradient|particle|typewriter|typed\.js|neon|\blime\b/i
    for (const file of files) {
      if (file.endsWith('contrast.js')) continue
      expect(readFileSync(file, 'utf8'), file).not.toMatch(banned)
    }
  })
})
