import ProjectLinks from './ProjectLinks.jsx'
import Section from './Section.jsx'

export default function Hackathon({ projects }) {
  const strip = projects.filter((p) => p.kind === 'hackathon-strip')
  if (strip.length === 0) return null
  return (
    <Section id="hackathon" title="Hackathon">
      <ul>
        {strip.map((p) => (
          <li key={p.id} className="flex flex-col gap-3 rounded-lg border border-edge bg-surface px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-xl font-semibold">{p.name}</p>
              <p className="text-muted">{p.note}</p>
            </div>
            <ProjectLinks project={p} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
