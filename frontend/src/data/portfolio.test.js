import { describe, it, expect } from 'vitest'
import portfolio from './portfolio.json'

const { profile, projects, socials, contact } = portfolio
const byName = (name) => projects.find((p) => p.name === name)
const hrefs = (project) => Object.fromEntries(project.links.map((l) => [l.label, l.href]))
const visible = JSON.stringify(portfolio)

describe('hero copy', () => {
  it('has the agreed headline and sub-line', () => {
    expect(profile.headline).toBe('I build AI agents that ship.')
    expect(profile.sub).toBe('Multi-agent systems, RAG pipelines and FastAPI backends.')
  })
})

describe('work projects', () => {
  const work = projects.filter((p) => p.kind === 'case-study')

  it('lists CareerCopilot AI, Auto-Poster, then Blood-Coord, best first', () => {
    expect(work.map((p) => p.name)).toEqual(['CareerCopilot AI', 'Social Media Auto-Poster', 'Blood-Coord'])
  })

  it('links CareerCopilot AI to its live site and repo', () => {
    expect(hrefs(byName('CareerCopilot AI'))).toEqual({
      Live: 'https://careercopilot-ai-1kc3.onrender.com',
      GitHub: 'https://github.com/ehsanaiverse/CareerCopilot_AI',
    })
  })

  it('links Auto-Poster to GitHub only, with no public demo', () => {
    const poster = byName('Social Media Auto-Poster')
    expect(hrefs(poster)).toEqual({ GitHub: 'https://github.com/ehsanaiverse/social-media-auto-poster' })
    expect(poster.summary).toBe('Local-first client tool. No public demo by design.')
  })

  it('links Blood-Coord to its live site and repo', () => {
    expect(hrefs(byName('Blood-Coord'))).toEqual({
      Live: 'https://blood-coord.onrender.com',
      GitHub: 'https://github.com/ehsanaiverse/Blood-Coord',
    })
  })

  it('credits the co-builder exactly', () => {
    expect(byName('CareerCopilot AI').credit).toBe('Co-built with Mouzan Raza.')
    expect(byName('Blood-Coord').credit).toBe("Prototype by Mouzan Raza. I'm a contributor.")
  })

  it('gives CareerCopilot AI and Auto-Poster the LangGraph workflow fact', () => {
    const fact = 'LangGraph multi-step agent workflows where specialized nodes split the work.'
    expect(byName('CareerCopilot AI').facts).toContain(fact)
    expect(byName('Social Media Auto-Poster').facts).toContain(fact)
  })

  it('does not say the same thing twice on a card', () => {
    for (const p of projects) {
      const lines = [p.summary, p.note, p.credit, ...p.facts].filter(Boolean).map((s) => s.toLowerCase())
      expect(new Set(lines).size, p.name).toBe(lines.length)
      expect(p.summary.toLowerCase(), p.name).not.toContain('mouzan')
      expect(p.summary.toLowerCase(), p.name).not.toMatch(/live on render/)
    }
  })

  it('never ships an empty card: summary and at least one https link each', () => {
    for (const p of projects) {
      expect(p.summary.trim().length, p.name).toBeGreaterThan(0)
      expect(p.links.length, p.name).toBeGreaterThan(0)
      for (const l of p.links) expect(l.href, p.name).toMatch(/^https:\/\//)
    }
  })
})

describe('card copy', () => {
  it('uses the agreed one-line summaries', () => {
    expect(byName('CareerCopilot AI').summary).toBe(
      'An AI job-search assistant that parses your resume, matches jobs and coaches you for interviews, using six LangGraph workflows.',
    )
    expect(byName('Blood-Coord').summary).toBe(
      'Matches blood donors with requesters by blood group and donation cooldown, with in-app chat that keeps phone numbers private.',
    )
  })

  it('records the README stack of each work project as a fact', () => {
    expect(byName('CareerCopilot AI').facts).toContain('Stack: LangGraph, LangChain, FastAPI, Docker')
    expect(byName('Social Media Auto-Poster').facts).toContain('Stack: LangGraph, SQLite')
    expect(byName('Blood-Coord').facts).toContain('Stack: FastAPI, React, TypeScript, PostgreSQL')
  })

  it('shows at most 3 highlights per card, each one an existing fact and never the stack line or the LangGraph workflow fact', () => {
    for (const p of projects) {
      const highlights = p.highlights ?? []
      expect(highlights.length, p.name).toBeLessThanOrEqual(3)
      for (const h of highlights) {
        expect(p.facts, p.name).toContain(h)
        expect(h).not.toMatch(/^Stack:/)
        expect(h).not.toMatch(/multi-step agent workflows/)
      }
    }
  })

  it('has dropped the "Strongest project" fact and the "No invented numbers" line', () => {
    expect(visible).not.toMatch(/Strongest project/i)
    expect(profile.approach).not.toContain('No invented numbers')
    expect(portfolio.suggestedQuestions.join(' ')).not.toMatch(/strongest/i)
  })
})

describe('hackathon strip', () => {
  it('is DawaCheck Rx with its repo and the event line', () => {
    const strip = projects.filter((p) => p.kind === 'hackathon-strip')
    expect(strip.map((p) => p.name)).toEqual(['DawaCheck Rx'])
    expect(strip[0].status).toBe('launch')
    expect(hrefs(strip[0])).toEqual({ GitHub: 'https://github.com/ehsanaiverse/dawacheck-rx' })
    expect(strip[0].note).toBe('Haripur Builders Hack Day, 5 Dec 2026, team of 3.')
  })
})

describe('content that must stay out', () => {
  it('ships no developer notes: the whole JSON is bundled into the public site', () => {
    for (const p of projects) expect(Object.keys(p), p.name).not.toContain('internalNotes')
  })

  it.each(['swarm', 'tiktok', 'hamraaz', 'medibot', 'private work'])('does not mention %s', (word) => {
    expect(visible.toLowerCase()).not.toContain(word)
  })

  it('has no screenshots field, so no media block can render empty', () => {
    for (const p of projects) expect(p.screenshots ?? []).toEqual([])
  })
})

describe('contact and socials', () => {
  it('has the contact email and the four profile links, with no Hugging Face link for now', () => {
    expect(contact.email).toBe('ehsanullah.contact@gmail.com')
    const urls = Object.fromEntries(socials.map((s) => [s.platform, s.url]))
    expect(urls).toMatchObject({
      GitHub: 'https://github.com/ehsanaiverse',
      LinkedIn: 'https://www.linkedin.com/in/ehsanaiverse',
      Instagram: 'https://www.instagram.com/ehsanaiverse',
      Discord: 'https://discord.com/users/1450082729881505824',
    })
    expect(Object.keys(urls)).not.toContain('Hugging Face')
  })

  it('keeps Facebook footer-only and has no X', () => {
    const facebook = socials.find((s) => s.platform === 'Facebook')
    expect(facebook.url).toBe('https://www.facebook.com/ehsanaiverse')
    expect(facebook.footerOnly).toBe(true)
    expect(socials.filter((s) => s.footerOnly)).toHaveLength(1)
    expect(socials.map((s) => s.platform.toLowerCase())).not.toEqual(expect.arrayContaining(['x']))
  })
})
