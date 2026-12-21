import { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'

export default function Experience({ items }) {
  const wrapRef = useRef(null)
  const [fill, setFill] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const el = wrapRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const progress = (window.innerHeight * 0.72 - rect.top) / rect.height
      setFill(Math.min(Math.max(progress, 0), 1))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section id="experience" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="05" label="Professional Experience" title="Professional Experience" />
        <div ref={wrapRef} className="relative mx-auto mt-16 max-w-5xl">
          <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-px bg-line md:left-1/2" />
          <div aria-hidden="true" className="absolute left-5 top-0 w-[3px] -translate-x-[1px] rounded bg-accent md:left-1/2"
            style={{ height: `${fill * 100}%` }} />
          <div className="space-y-12 md:space-y-16">
            {items.map((item, i) => {
              const left = i % 2 === 0
              return (
                <div key={`${item.role}-${item.dates}`} className="relative pl-14 md:grid md:grid-cols-2 md:gap-16 md:pl-0">
                  <span aria-hidden="true"
                    className="absolute left-5 top-8 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-[3px] border-accent bg-page md:left-1/2" />
                  <Reveal className={left ? 'md:col-start-1' : 'md:col-start-2'} delay={80}>
                    <article className="term-card rounded-2xl border border-line bg-surface p-7">
                      <p className="inline-block rounded-full border border-accent/60 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-wide text-accent">
                        {item.dates}
                      </p>
                      <h3 className="mt-4 font-heading text-xl font-bold text-fg">{item.role}</h3>
                      <p className="mt-1 font-mono text-sm text-accent">{item.company}</p>
                      <ul className="mt-4 space-y-2.5 text-[0.95rem] leading-relaxed text-muted">
                        {item.bullets.map((b) => (
                          <li key={b} className="flex gap-2.5">
                            <span className="mt-0.5 shrink-0 text-accent" aria-hidden="true">▸</span>{b}
                          </li>
                        ))}
                      </ul>
                      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
                        {item.tags.map((tag) => (
                          <li key={tag} className="rounded-full border border-line bg-raised px-3 py-1 font-mono text-xs text-muted">{tag}</li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
