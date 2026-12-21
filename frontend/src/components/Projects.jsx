import ProjectCard from './ProjectCard.jsx'
import Section from './Section.jsx'

export default function Projects({ projects }) {
  const work = projects.filter((p) => p.kind === 'case-study')
  if (work.length === 0) return null
  return (
    <Section id="work" title="Work">
      <div className="grid gap-4 lg:grid-cols-3">
        {work.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  )
}
