import BulletList from './BulletList.jsx'
import ProjectLinks from './ProjectLinks.jsx'

const STACK = /^Stack:\s*/
const MAX_BULLETS = 3
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)

export default function ProjectCard({ project }) {
  const { id, name, summary, note, credit, facts, highlights, gaps } = project
  const titleId = `project-${id}`
  const stack = facts.find((f) => STACK.test(f))?.replace(STACK, '').split(/,\s*/) ?? []
  const tradeOffs = gaps?.length ? `Trade-offs: ${gaps.map((g, i) => (i ? lowerFirst(g) : g)).join('; ')}.` : null
  return (
    <article aria-labelledby={titleId} className="flex flex-col rounded-lg border border-edge bg-surface p-6">
      <h3 id={titleId} className="font-heading text-2xl font-semibold">
        {name}
      </h3>
      <p className="mt-2">{summary}</p>
      {note && <p className="mt-2 font-mono text-sm text-muted">{note}</p>}
      {stack.length > 0 && (
        <ul aria-label="Tech stack" className="mt-3 flex flex-wrap gap-2">
          {stack.map((tech) => (
            <li key={tech} className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted">
              {tech}
            </li>
          ))}
        </ul>
      )}
      <BulletList label="Highlights" items={highlights?.slice(0, MAX_BULLETS)} />
      {tradeOffs && <p className="mt-3 text-sm text-muted">{tradeOffs}</p>}
      {credit && <p className="mt-3 text-sm">{credit}</p>}
      <ProjectLinks project={project} className="mt-auto pt-5" />
    </article>
  )
}
