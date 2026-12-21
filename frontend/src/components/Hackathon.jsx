import ProjectLinks from './ProjectLinks.jsx'
import Reveal from './Reveal.jsx'
import Section from './Section.jsx'

export default function Hackathon({ projects }) {
  const strip = projects.filter((p) => p.kind === 'hackathon-strip')
  if (strip.length === 0) return null
  return (
    <Section id="hackathon" title="Hackathon" eyebrow="03 — Built under pressure">
      <ul className="space-y-4">
        {strip.map((p) => (
          <Reveal key={p.id} as="li" className="card-lift flex flex-col gap-4 rounded-3xl border border-edge bg-surface px-7 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              {p.image ? <img src={p.image.src} alt={p.image.alt} loading="lazy" className="hidden h-20 w-32 shrink-0 rounded-2xl border border-line object-cover sm:block" /> : null}
              <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent text-accent-fg">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4z" /><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1" /></svg>
              </span>
              <div>
                <p className="font-heading text-2xl font-semibold">{p.name}</p>
                <p className="text-muted">{p.summary} {p.note}</p>
              </div>
            </div>
            <ProjectLinks project={p} />
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
