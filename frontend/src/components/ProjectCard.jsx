import ProjectLinks from './ProjectLinks.jsx'

const STACK = /^Stack:\s*/
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)

// Small architecture motif per project, drawn in the brand palette. Decorative only.
function Visual({ id }) {
  const common = 'h-full w-full'
  if (id === 'careercopilot-ai') return (
    <svg viewBox="0 0 400 150" className={common} aria-hidden="true">
      {[30, 62, 94].map((y, i) => <rect key={y} x="36" y={y} width={150 - i * 34} height="14" rx="7" fill={i === 0 ? 'var(--c-accent)' : 'var(--c-line)'} />)}
      <path d="M205 75h55" stroke="var(--c-edge)" strokeWidth="2" className="flow-line" />
      <circle cx="292" cy="75" r="34" fill="none" stroke="var(--c-accent)" strokeWidth="3" />
      <path d="M278 75l10 10 18-20" fill="none" stroke="var(--c-fg)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="338" y="52" width="42" height="46" rx="8" fill="var(--c-line)" />
    </svg>)
  if (id === 'social-media-auto-poster') return (
    <svg viewBox="0 0 400 150" className={common} aria-hidden="true">
      <rect x="36" y="38" width="92" height="74" rx="10" fill="var(--c-line)" />
      <rect x="52" y="56" width="60" height="10" rx="5" fill="var(--c-accent)" />
      <rect x="52" y="76" width="44" height="10" rx="5" fill="var(--c-edge)" />
      {[48, 75, 102].map((y) => <path key={y} d={`M128 75 C 175 75, 185 ${y}, 228 ${y}`} fill="none" stroke="var(--c-edge)" strokeWidth="2" className="flow-line" />)}
      {[48, 75, 102].map((y, i) => <circle key={y} cx="252" cy={y} r="15" fill={i === 1 ? 'var(--c-accent)' : 'var(--c-surface)'} stroke="var(--c-edge)" strokeWidth="2" />)}
      <path d="M292 75h58M336 60l16 15-16 15" fill="none" stroke="var(--c-fg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>)
  return (
    <svg viewBox="0 0 400 150" className={common} aria-hidden="true">
      <path d="M200 32c16 22 30 38 30 56a30 30 0 1 1-60 0c0-18 14-34 30-56z" fill="var(--c-accent)" />
      {[70, 110, 290, 330].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 100 : 52} r="17" fill="var(--c-surface)" stroke="var(--c-edge)" strokeWidth="2" />)}
      {[87, 127].map((x) => <path key={x} d={`M${x} 76h55`} stroke="var(--c-edge)" strokeWidth="2" className="flow-line" />)}
      {[258, 313].map((x) => <path key={x} d={`M${x} 76h-28`} stroke="var(--c-edge)" strokeWidth="2" className="flow-line" />)}
    </svg>)
}

export default function ProjectCard({ project }) {
  const { id, name, summary, note, credit, facts, gaps, caseStudy, image } = project
  const titleId = `project-${id}`
  const stack = facts.find((f) => STACK.test(f))?.replace(STACK, '').split(/,\s*/) ?? []
  const tradeOffs = gaps?.length ? `Trade-offs: ${gaps.map((g, i) => (i ? lowerFirst(g) : g)).join('; ')}.` : null
  return (
    <article aria-labelledby={titleId} className="card-lift flex h-full flex-col overflow-hidden rounded-3xl border border-edge bg-surface">
      {image ? (
        <img src={image.src} alt={image.alt} loading="lazy" className="h-44 w-full border-b border-line object-cover object-top" />
      ) : (
        <div aria-hidden="true" className="h-44 border-b border-line bg-page p-4"><Visual id={id} /></div>
      )}
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 id={titleId} className="font-heading text-2xl font-semibold tracking-tight">{name}</h3>
        <p className="mt-2.5 text-muted">{summary}</p>
        {note && <p className="mt-2 font-mono text-sm text-muted">{note}</p>}
        {stack.length > 0 && (
          <ul aria-label="Tech stack" className="mt-4 flex flex-wrap gap-2">
            {stack.map((tech) => (
              <li key={tech} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-muted">{tech}</li>
            ))}
          </ul>
        )}
        {caseStudy && (
          <details className="group mt-4 rounded-2xl border border-line px-4 py-3">
            <summary className="cursor-pointer font-medium marker:text-muted">Case study</summary>
            <dl className="mt-3 space-y-3 text-sm">
              <div><dt className="font-mono text-xs uppercase tracking-wider text-muted">Problem</dt><dd className="mt-1">{caseStudy.problem}</dd></div>
              <div><dt className="font-mono text-xs uppercase tracking-wider text-muted">What I built</dt><dd className="mt-1">{caseStudy.built}</dd></div>
              <div><dt className="font-mono text-xs uppercase tracking-wider text-muted">Outcome</dt><dd className="mt-1">{caseStudy.outcome}</dd></div>
            </dl>
          </details>
        )}
        {tradeOffs && <p className="mt-3 text-sm text-muted">{tradeOffs}</p>}
        {credit && <p className="mt-3 text-sm font-medium">{credit}</p>}
        <ProjectLinks project={project} className="mt-auto pt-6" />
      </div>
    </article>
  )
}
