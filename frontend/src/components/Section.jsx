import Reveal from './Reveal.jsx'

export default function Section({ id, title, eyebrow, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="shell py-16 sm:py-20 lg:py-24">
      <Reveal>
        {eyebrow && <p className="mb-3 font-mono text-sm uppercase tracking-[0.2em] text-muted">{eyebrow}</p>}
        <div className="mb-10 flex items-end gap-6">
          <h2 id={`${id}-title`} className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
          <div aria-hidden="true" className="mb-3 hidden h-px flex-1 bg-line sm:block" />
          <div aria-hidden="true" className="mb-3 h-1.5 w-14 shrink-0 bg-accent" />
        </div>
      </Reveal>
      {children}
    </section>
  )
}
