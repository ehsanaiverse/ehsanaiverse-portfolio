import { describe, it, expect } from 'vitest'
import portfolio from './portfolio.json'
import { fallbackAnswer } from './fallbackAnswers.js'

describe('fallbackAnswer', () => {
  it('answers a freelance question with availability, services and email from the content', () => {
    const answer = fallbackAnswer('Is he available for freelance, and for what?', portfolio)
    expect(answer).toContain(portfolio.profile.availability)
    expect(answer).toContain(portfolio.profile.services[0])
    expect(answer).toContain(portfolio.contact.email)
  })

  it('answers a project question with project names and summaries', () => {
    const answer = fallbackAnswer('What has he shipped to production?', portfolio)
    for (const project of portfolio.projects) {
      expect(answer).toContain(project.name)
      expect(answer).toContain(project.summary)
    }
  })

  it('answers a failures-and-safety question with the approach list, not the projects', () => {
    const answer = fallbackAnswer('How does he handle agent failures and safety?', portfolio)
    for (const item of portfolio.profile.approach) expect(answer).toContain(item)
    expect(answer).not.toContain(portfolio.projects[0].name)
  })

  it('answers anything else with the about line and the email', () => {
    const answer = fallbackAnswer('What colour is the sky?', portfolio)
    expect(answer).toContain(portfolio.profile.about)
    expect(answer).toContain(portfolio.contact.email)
  })

  it('gives every suggested question a non-empty answer', () => {
    for (const question of portfolio.suggestedQuestions) {
      expect(fallbackAnswer(question, portfolio).trim().length).toBeGreaterThan(0)
    }
  })

  it('never contains a number that is not in the content', () => {
    const allowed = JSON.stringify(portfolio).match(/\d+/g)
    for (const question of [...portfolio.suggestedQuestions, 'anything else']) {
      const numbers = fallbackAnswer(question, portfolio).match(/\d+/g) ?? []
      for (const number of numbers) expect(allowed).toContain(number)
    }
  })

  it('does not throw on an empty question', () => {
    expect(fallbackAnswer('', portfolio)).toContain(portfolio.contact.email)
  })
})
