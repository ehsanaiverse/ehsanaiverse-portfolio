import Reveal from './Reveal.jsx'

export default function SectionHeader({ index, label, title, sub, align = 'center' }) {
  const centered = align === 'center'
  return (
    <Reveal className={centered ? 'text-center' : ''}>
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        [{index}] {'//'} {label}
      </p>
      <h2 className="mt-3 font-heading text-4xl font-bold tracking-tight text-fg sm:text-5xl">{title}</h2>
      <div aria-hidden="true" className={`mt-5 h-1 w-16 rounded bg-accent ${centered ? 'mx-auto' : ''}`} />
      {sub ? <p className={`mt-5 max-w-2xl text-muted ${centered ? 'mx-auto' : ''}`}>{sub}</p> : null}
    </Reveal>
  )
}
