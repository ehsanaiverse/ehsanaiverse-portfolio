import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import ExternalLink from './ExternalLink.jsx'

function Block({ label, children }) {
  return (
    <section className="mt-7">
      <h3 className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-accent">
        <span aria-hidden="true">$ </span>{label}
      </h3>
      <div className="mt-2.5 text-[0.95rem] leading-relaxed text-muted">{children}</div>
    </section>
  )
}

// Slide-over case study for a featured project. Content comes from the
// project's caseStudy/facts/gaps in portfolio.json; DawaCheck (no
// caseStudy block) is built from its summary, facts and note.
export default function CaseStudyDrawer({ project, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    if (!project) return undefined
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [project, onClose])

  if (!project) return null

  const cs = project.caseStudy ?? {
    problem: project.summary,
    built: (project.facts ?? []).join('. ') + (project.note ? ` ${project.note}` : ''),
    outcome: 'Shipped as a working hackathon build with a public repo.',
  }
  const live = project.links.find((l) => l.label === 'Live')
  const code = project.links.find((l) => l.label === 'GitHub')

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={`${project.name} case study`}>
      <button type="button" aria-label="Close case study" onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/70 backdrop-blur-[2px]" />
      <div className="drawer-in absolute right-0 top-0 flex h-full w-[min(34rem,100vw)] flex-col overflow-y-auto border-l border-line bg-[#141110] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-[#141110]/95 px-6 py-4 backdrop-blur">
          <p className="font-mono text-sm text-muted">
            <span className="text-accent">$</span> case-study/<span className="text-fg">{project.id}</span>
          </p>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close case study panel"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line text-muted transition hover:border-accent hover:text-accent">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="px-6 pb-10 pt-6 sm:px-8">
          {project.image && (
            <img src={project.image.src} alt={project.image.alt}
              className="h-52 w-full rounded-md border border-line object-cover object-top" />
          )}
          <h2 className="mt-6 font-heading text-3xl font-bold leading-tight text-fg">{project.name}</h2>
          <p className="mt-1.5 font-mono text-sm text-accent">&lt;/&gt; {project.category}</p>
          {project.credit && <p className="mt-2 text-sm italic text-muted">{project.credit}</p>}
          {(project.skillTags ?? []).length > 0 && (
            <p className="mt-4 flex flex-wrap gap-1.5">
              {project.skillTags.map((tag) => (
                <span key={tag} className="rounded border border-accent/40 px-2 py-0.5 font-mono text-[0.68rem] text-accent">{tag}</span>
              ))}
            </p>
          )}

          <Block label="problem"><p>{cs.problem}</p></Block>
          <Block label="what_i_built"><p>{cs.built}</p></Block>
          <Block label="outcome"><p>{cs.outcome}</p></Block>

          {(project.facts ?? []).length > 0 && (
            <Block label="facts">
              <ul className="space-y-2">
                {project.facts.map((fact) => (
                  <li key={fact} className="flex gap-2.5">
                    <span className="text-accent" aria-hidden="true">▸</span><span>{fact}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}
          {(project.gaps ?? []).length > 0 && (
            <Block label="known_trade_offs">
              <ul className="space-y-2">
                {project.gaps.map((gap) => (
                  <li key={gap} className="flex gap-2.5">
                    <span className="text-accent" aria-hidden="true">▸</span><span>{gap}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          <div className="mt-9 flex flex-wrap gap-3">
            {live && (
              <ExternalLink href={live.href} context={`${project.name} live site`}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 font-mono text-sm font-semibold text-accent-fg transition hover:brightness-110">
                Visit live site <Icon name="external" size={15} />
              </ExternalLink>
            )}
            {code && (
              <ExternalLink href={code.href} context={`${project.name} on GitHub`}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-edge px-5 font-mono text-sm font-semibold text-fg transition hover:border-accent hover:text-accent">
                View code <Icon name="external" size={15} />
              </ExternalLink>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
