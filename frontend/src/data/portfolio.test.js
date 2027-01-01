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

  it('lists CareerCopilot AI, Auto-Poster, AI Agent Platform, then Blood-Coord, best first', () => {
    expect(work.map((p) => p.name)).toEqual(['CareerCopilot AI', 'Social Media Auto-Poster', 'AI Agent Platform', 'Blood-Coord'])
  })

  it('links CareerCopilot AI to its live site and repo', () => {
    expect(hrefs(byName('CareerCopilot AI'))).toEqual({
      Live: 'https://careercopilot-ai-1kc3.onrender.com',
      GitHub: 'https://github.com/ehsanaiverse/CareerCopilot_AI',
    })
  })

  it('links Auto-Poster to its public repo, local-first with no live demo', () => {
    const poster = byName('Social Media Auto-Poster')
    expect(hrefs(poster)).toEqual({
      GitHub: 'https://github.com/ehsanaiverse/social-media-auto-poster',
    })
    expect(poster.statusLabel).toBe('Local-first')
    expect(poster.summary).toMatch(/no hosted demo/)
    expect(poster.summary.toLowerCase()).not.toContain('tiktok')
  })

  it('links AI Agent Platform to its repo only, honestly in development', () => {
    const platform = byName('AI Agent Platform')
    expect(hrefs(platform)).toEqual({
      GitHub: 'https://github.com/ehsanaiverse/ai-agent-platform',
    })
    expect(platform.statusLabel).toBe('In development')
    expect(platform.summary).toMatch(/no live demo yet/)
    expect(platform.image.src).toBe('/projects/ai-agent-platform.svg')
  })

  it('links Blood-Coord to its live site and repo', () => {
    expect(hrefs(byName('Blood-Coord'))).toEqual({
      Live: 'https://blood-coord.onrender.com',
      GitHub: 'https://github.com/ehsanaiverse/Blood-Coord',
    })
  })

  it('shows a real Blood-Coord landing screenshot on the card', () => {
    const image = byName('Blood-Coord').image
    expect(image.src).toBe('/projects/blood-coord.svg')
    expect(image.alt).toMatch(/Blood-Coord landing page/)
  })

  it('serves every project picture locally, never from an external host', () => {
    for (const p of projects) {
      expect(p.image?.src, p.name).toMatch(/^\/projects\/[a-z0-9-]+\.svg$/)
      expect(p.image?.alt?.trim().length, p.name).toBeGreaterThan(0)
    }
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
      expect(p.summary.toLowerCase(), p.name).not.toMatch(/live on render/)
    }
  })

  it('never ships an empty card: summary each, https links where public', () => {
    for (const p of projects) {
      expect(p.summary.trim().length, p.name).toBeGreaterThan(0)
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

  it('has no duplicated highlights field; case-study projects carry problem/built/outcome', () => {
    for (const p of projects) {
      expect(p.highlights, p.name).toBeUndefined()
      if (p.kind === 'case-study') {
        for (const key of ['problem', 'built', 'outcome']) expect(p.caseStudy[key], `${p.name} ${key}`).toBeTruthy()
      }
    }
  })

  it('has dropped the "Strongest project" fact and the "No invented numbers" line', () => {
    expect(visible).not.toMatch(/Strongest project/i)
    expect(profile.approach).not.toContain('No invented numbers')
    expect(portfolio.suggestedQuestions.join(' ')).not.toMatch(/strongest/i)
  })
})

describe('hackathon project', () => {
  it('is DawaCheck Rx with its repo and the event line', () => {
    const strip = projects.filter((p) => p.id === 'dawacheck-rx')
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
  it('has the contact email and the four profile links', () => {
    expect(contact.email).toBe('ehsanullah.contact@gmail.com')
    const urls = Object.fromEntries(socials.map((s) => [s.platform, s.url]))
    expect(urls).toMatchObject({
      GitHub: 'https://github.com/ehsanaiverse',
      LinkedIn: 'https://www.linkedin.com/in/ehsanaiverse',
      Instagram: 'https://www.instagram.com/ehsanaiverse',
    })
    expect(urls.Facebook).toBe('https://www.facebook.com/ehsanaiverse')
    expect(urls['Hugging Face']).toBeUndefined()
  })

  it('has Facebook, no Discord, and no X', () => {
    const facebook = socials.find((s) => s.platform === 'Facebook')
    expect(facebook.url).toBe('https://www.facebook.com/ehsanaiverse')
    expect(socials.map((s) => s.platform)).toEqual(['GitHub', 'LinkedIn', 'Instagram', 'Facebook'])
    expect(socials.map((s) => s.platform.toLowerCase())).not.toEqual(expect.arrayContaining(['x', 'discord']))
  })
})

describe('de-generic content cleanup', () => {
  it('keeps grounded/deterministic/honest phrasing in one place only', () => {
    const sections = JSON.stringify({
      expertise: portfolio.expertise,
      skillGroups: portfolio.skillGroups,
      experience: portfolio.experience,
      tagline: profile.tagline,
    }).toLowerCase()
    expect(sections).not.toMatch(/grounded|deterministic|honest/)
    expect(profile.comment.toLowerCase()).toMatch(/grounded/)
  })

  it('achievements are real: hack day + live production, no CGPA filler', () => {
    expect(portfolio.achievements.map((a) => a.title)).toEqual(['Haripur Builders Hack Day', 'CareerCopilot AI'])
    expect(JSON.stringify(portfolio.achievements)).not.toMatch(/CGPA|Pak Angels/)
  })

  it('skills include AWS and Redis to match the About/LinkedIn stack', () => {
    const groups = Object.fromEntries(portfolio.skillGroups.map((g) => [g.title, g.skills]))
    expect(groups['Cloud & DevOps']).toContain('AWS')
    expect(groups.Backend).toContain('Redis')
  })

  it('every project carries skillTags for the highlight mapping', () => {
    for (const p of projects) expect(p.skillTags.length, p.name).toBeGreaterThan(0)
  })
})
