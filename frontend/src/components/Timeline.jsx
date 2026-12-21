import Reveal from './Reveal.jsx'
import Section from './Section.jsx'

// Roadmap-style journey: a vertical line with milestone nodes, one-page scroll.
export default function Timeline({ items }) {
  if (!items?.length) return null
  return (
    <Section id="journey" title="Journey" eyebrow="02 — Roadmap">
      <ol className="relative ml-3 space-y-10 border-l-2 border-line pl-8 sm:ml-6 sm:pl-12">
        {items.map((item, i) => (
          <Reveal key={item.title} as="li" delay={i * 100} className="relative">
            <span aria-hidden="true" className="absolute -left-[2.65rem] top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-accent bg-page sm:-left-[3.65rem]">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
            <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted">{item.when}</p>
            <h3 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight">{item.title}</h3>
            <p className="mt-2 max-w-[68ch] text-muted">{item.text}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
