import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'
import ExternalLink from './ExternalLink.jsx'

function ProjectCard({ project, active }) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const live = project.links.find((l) => l.label === 'Live')
  const code = project.links.find((l) => l.label === 'GitHub')
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-card text-left shadow-2xl">
      <div className="relative h-44 shrink-0 overflow-hidden bg-raised sm:h-48">
        {project.image ? (
          <img src={project.image.src} alt={project.image.alt} onLoad={() => setImgLoaded(true)}
            className={`img-fade h-full w-full object-cover object-top transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center" aria-hidden="true">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface text-accent">
              <Icon name={live ? 'network' : 'lock'} size={22} />
            </span>
            <p className="font-mono text-xs text-muted">
              <span className="text-accent">$</span> {live ? 'live deployment' : 'private client project'}
            </p>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-[1.35rem] font-bold leading-tight text-fg">{project.name}</h3>
        <p className="mt-1.5 font-mono text-sm text-accent">&lt;/&gt; {project.category}</p>
        <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">Description</p>
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">{project.summary}</p>
        {project.credit && <p className="mt-2 text-xs italic text-muted">{project.credit}</p>}
        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 font-mono text-xs">
          <div>
            <dt className="uppercase tracking-widest text-muted">Stack</dt>
            <dd className="mt-1 font-semibold text-accent">{project.stack}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-widest text-muted">Status</dt>
            <dd className="mt-1 font-semibold">
              {live ? (
                <ExternalLink href={live.href} context={`${project.name} live site`} className="text-live hover:underline" tabIndex={active ? 0 : -1}>Live</ExternalLink>
              ) : project.statusLabel && code ? (
                <ExternalLink href={code.href} context={`${project.name} on GitHub`} className="text-accent hover:underline" tabIndex={active ? 0 : -1}>{project.statusLabel}</ExternalLink>
              ) : <span className="text-muted">Private</span>}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-widest text-muted">Code</dt>
            <dd className="mt-1 font-semibold">
              {code ? (
                <ExternalLink href={code.href} context={`${project.name} on GitHub`} className="text-[#7cc7ff] hover:underline" tabIndex={active ? 0 : -1}>GitHub</ExternalLink>
              ) : <span className="text-muted">On request</span>}
            </dd>
          </div>
        </dl>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <span className="min-w-0">
            <span className="block font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">Website</span>
            <span className="block truncate font-mono text-xs text-fg">{project.website}</span>
          </span>
          {live || code ? (
            <ExternalLink href={(live ?? code).href} context={live ? `${project.name} live site` : `${project.name} on GitHub`} tabIndex={active ? 0 : -1}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg transition hover:brightness-110">
              <Icon name="external" size={18} /><span className="sr-only">Visit {project.name}</span>
            </ExternalLink>
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-muted" aria-hidden="true">
              <Icon name="lock" size={17} />
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export default function ProjectsCarousel({ projects }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchX = useRef(null)
  const count = projects.length
  const go = useCallback((dir) => setIndex((i) => (i + dir + count) % count), [count])

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = setInterval(() => go(1), 4500)
    return () => clearInterval(id)
  }, [paused, go])

  const offsetOf = (i) => {
    let offset = i - index
    if (offset > count / 2) offset -= count
    if (offset < -count / 2) offset += count
    return offset
  }

  return (
    <section id="projects" className="overflow-hidden py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="04" label="Featured Projects" title="Featured Projects"
          sub="Intelligent systems that combine LLMs, RAG and automation — shipped, not just demoed." />
      </div>
      <Reveal className="mt-12">
        <div
          className="relative mx-auto h-[36rem] max-w-[90rem] sm:h-[37rem]"
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1)
            touchX.current = null
          }}
          role="region" aria-roledescription="carousel" aria-label="Featured projects"
        >
          {projects.map((project, i) => {
            const offset = offsetOf(i)
            const abs = Math.abs(offset)
            return (
              <div key={project.id}
                className="coverflow-card absolute left-1/2 top-0 h-full w-[min(88vw,23.75rem)]"
                style={{
                  transform: `translateX(calc(-50% + ${offset * 68}%)) scale(${abs === 0 ? 1 : abs === 1 ? 0.88 : 0.76}) perspective(1200px) rotateY(${offset * -7}deg)`,
                  opacity: abs > 2 ? 0 : abs === 0 ? 1 : abs === 1 ? 0.55 : 0.28,
                  zIndex: 10 - abs,
                  pointerEvents: abs > 1 ? 'none' : 'auto',
                }}
                aria-hidden={abs !== 0}
                onClick={() => { if (abs === 1) setIndex(i) }}
              >
                <ProjectCard project={project} active={abs === 0} />
              </div>
            )
          })}
        </div>
        <div className="mt-8 flex items-center justify-center gap-5">
          <button type="button" onClick={() => go(-1)} aria-label="Previous project"
            className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-card text-fg transition hover:border-accent hover:text-accent">
            <Icon name="chevL" />
          </button>
          <div className="flex items-center gap-2">
            {projects.map((p, i) => (
              <button key={p.id} type="button" onClick={() => setIndex(i)}
                aria-label={`Show ${p.name}`} aria-current={i === index ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all duration-500 ${i === index ? 'w-9 bg-accent' : 'w-2.5 bg-edge hover:bg-muted'}`} />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Next project"
            className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-card text-fg transition hover:border-accent hover:text-accent">
            <Icon name="chevR" />
          </button>
        </div>
        <p className="sr-only" aria-live="polite">Showing {projects[index].name}, project {index + 1} of {count}</p>
      </Reveal>
    </section>
  )
}
