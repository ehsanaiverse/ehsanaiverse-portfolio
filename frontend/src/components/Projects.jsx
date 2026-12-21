import ProjectCard from './ProjectCard.jsx'
import Reveal from './Reveal.jsx'
import Section from './Section.jsx'

export default function Projects({ projects }) {
  const work = projects.filter((p) => p.kind === 'case-study')
  if (work.length === 0) return null
  return (
    <Section id="work" title="Selected work" eyebrow="01 — Proof, not promises">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {work.map((project, i) => (
          <Reveal key={project.id} delay={i * 120} className="h-full"><ProjectCard project={project} /></Reveal>
        ))}
      </div>
    </Section>
  )
}
