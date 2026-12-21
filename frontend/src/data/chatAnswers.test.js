import { describe, it, expect } from 'vitest'
import portfolio from './portfolio.json'
import { INITIAL_CHIPS, buildChatAnswer, matchKeywordTopic } from './chatAnswers.js'

const text = (answer) => JSON.stringify(answer)

describe('chatAnswers', () => {
  it('initial chips match the reference set', () => {
    expect(INITIAL_CHIPS).toEqual([
      'Who is Ehsan?', 'What are his skills?', 'Projects', 'Experience',
      'Achievements', 'Contact', 'Hire Me',
    ])
  })

  it('who answer carries CGPA 3.85 and follow-ups, no CrewAI anywhere', () => {
    const who = buildChatAnswer('who', portfolio)
    expect(text(who)).toContain('3.85')
    expect(who.followUps).toEqual(['Skills', 'Projects', 'Experience', 'Contact'])
    for (const topic of ['who', 'skills', 'projects', 'experience', 'achievements', 'contact', 'hire', 'rag', 'agentic', 'education']) {
      expect(text(buildChatAnswer(topic, portfolio)).toLowerCase()).not.toContain('crewai')
    }
  })

  it('projects answer links live/GitHub, Auto-Poster GitHub only', () => {
    const projects = buildChatAnswer('projects', portfolio)
    const numbered = projects.blocks.find((b) => b.type === 'numbered')
    expect(numbered.items).toHaveLength(4)
    const hrefs = numbered.items.flatMap((i) => i.segments).filter((s) => s.href).map((s) => s.href)
    expect(numbered.items[0].tags).toContain('LangGraph')
    expect(hrefs).toContain('https://careercopilot-ai-1kc3.onrender.com')
    expect(hrefs).toContain('https://github.com/ehsanaiverse/social-media-auto-poster')
    expect(text(projects)).toContain('Co-built with Mouzan Raza')
  })

  it('hire and contact answers end with mailto email link', () => {
    for (const topic of ['hire', 'contact']) {
      expect(text(buildChatAnswer(topic, portfolio))).toContain('mailto:ehsanullah.contact@gmail.com')
    }
  })

  it('keyword matching routes topics, education has no follow-ups', () => {
    expect(matchKeywordTopic('What is his CGPA?')).toBe('education')
    expect(matchKeywordTopic('Has he built RAG systems?')).toBe('rag')
    expect(matchKeywordTopic('Which projects use multiple agents?')).toBe('projects')
    expect(matchKeywordTopic('Is he available for freelance?')).toBe('hire')
    expect(matchKeywordTopic('Tell me a joke')).toBeNull()
    expect(buildChatAnswer('education', portfolio).followUps).toEqual([])
    expect(matchKeywordTopic('$ help')).toBe('help')
    expect(matchKeywordTopic('projects')).toBe('projects')
    expect(matchKeywordTopic('$ cgpa')).toBe('education')
    expect(JSON.stringify(buildChatAnswer('help', portfolio))).toContain('$ projects')
    expect(buildChatAnswer('hire', portfolio).actions).toContain('resume')
    expect(buildChatAnswer('contact', portfolio).actions).toContain('copy')
  })

  it('easter egg commands route exactly and stay tasteful', () => {
    expect(matchKeywordTopic('sudo hire-ehsan')).toBe('sudoHire')
    expect(matchKeywordTopic('$ sudo hire ehsan')).toBe('sudoHire')
    expect(matchKeywordTopic('chai')).toBe('chai')
    expect(matchKeywordTopic('coffee')).toBe('chai')
    expect(matchKeywordTopic('secret')).toBe('secret')
    expect(matchKeywordTopic('easter egg')).toBe('secret')
    const sudo = buildChatAnswer('sudoHire', portfolio)
    expect(text(sudo)).toContain('permission granted')
    expect(sudo.actions).toEqual(['email', 'resume', 'projects'])
    expect(text(buildChatAnswer('chai', portfolio))).toContain('Haripur')
    expect(text(buildChatAnswer('secret', portfolio))).toContain('sudo hire-ehsan')
    expect(text(buildChatAnswer('help', portfolio))).toContain('hidden')
    // Normal routing unaffected: sentences still go to their topics/agent.
    expect(matchKeywordTopic('I want to hire him for a project')).toBe('hire')
    expect(matchKeywordTopic('Do you like coffee with projects?')).toBe('projects')
  })
})
