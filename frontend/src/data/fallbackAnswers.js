// Offline answers, used only when the agent cannot answer.
// Built from portfolio.json fields only, so nothing here can be invented.

const FREELANCE = /freelanc|available|hire|hiring|remote|work with|service/i
const APPROACH = /fail|safe|guardrail|fallback|hallucinat/i
const PROJECTS = /project|built|build|shipped|production|portfolio|strongest|agents?\b|\brag\b/i

function availabilityAnswer({ profile, contact }) {
  return `${profile.availability} Services: ${profile.services.join(', ')}. Email ${contact.email}.`
}

function approachAnswer({ profile, contact }) {
  return `How I handle failures and safety: ${profile.approach.join(', ')}. Email ${contact.email}.`
}

function projectsAnswer({ projects, contact }) {
  const list = projects.map((p) => `${p.name}: ${p.summary}`).join(' ')
  return `${list} For details, email ${contact.email}.`
}

function defaultAnswer({ profile, contact }) {
  return `${profile.about} For anything else, email ${contact.email}.`
}

export function fallbackAnswer(question, portfolio) {
  const text = typeof question === 'string' ? question : ''
  if (FREELANCE.test(text)) return availabilityAnswer(portfolio)
  if (APPROACH.test(text)) return approachAnswer(portfolio)
  if (PROJECTS.test(text)) return projectsAnswer(portfolio)
  return defaultAnswer(portfolio)
}
