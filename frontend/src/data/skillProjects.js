// Skill -> featured projects mapping for the Skills section highlight.
// Exact matches come from each project's skillTags in portfolio.json;
// aliases cover checklist skills that show up inside a tagged stack
// (e.g. REST APIs are the FastAPI services, CI/CD is the Docker +
// GitHub Actions deploy path). Skills with no featured project return
// an empty list so the UI can say so instead of dead-clicking.

const ALIASES = {
  'REST APIs': 'FastAPI',
  'Tool Calling': 'LangGraph',
  'Structured Outputs': 'LangGraph',
  'Prompt Engineering': 'LangGraph',
  'CI/CD': 'Docker',
  Git: 'GitHub',
  GitHub: 'GitHub',
}

export function projectsForSkill(skill, projects) {
  const tag = ALIASES[skill] ?? skill
  return projects.filter((project) => {
    if (tag === 'GitHub') return (project.links ?? []).some((l) => l.label === 'GitHub')
    return (project.skillTags ?? []).includes(tag)
  })
}
