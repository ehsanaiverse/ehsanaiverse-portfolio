import Reveal from './Reveal.jsx'
import Section from './Section.jsx'

function Group({ title, items, delay }) {
  return (
    <Reveal delay={delay} className="h-full rounded-3xl border border-edge bg-surface p-7">
      <h3 className="font-heading text-xl font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-muted">
            <svg className="mt-1 shrink-0" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--c-mark)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
            {item}
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export default function About({ profile }) {
  return (
    <Section id="about" title="About" eyebrow="04 — The engineer">
      <Reveal className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <img src="https://github.com/ehsanaiverse.png?size=460" alt="Ehsan Ullah" width="150" height="150" loading="lazy" className="h-36 w-36 shrink-0 rounded-3xl border border-edge object-cover" />
        <div>
          <p className="max-w-[68ch] text-2xl leading-snug">{profile.about}</p>
          <p className="mt-4 font-mono text-sm text-muted">{profile.education}</p>
        </div>
      </Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <Group title="What I build" items={profile.services} delay={0} />
        <Group title="How I work" items={profile.approach} delay={120} />
      </div>
    </Section>
  )
}
