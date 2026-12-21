import Icon from './Icon.jsx'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'
import { useCountUp } from '../hooks/useCountUp.js'

const pad = (n) => String(n + 1).padStart(2, '0')

function CardShell({ index, children, className = '' }) {
  return (
    <article className={`term-card h-full rounded-2xl border border-line bg-surface p-7 ${className}`}>
      <span aria-hidden="true" className="ghost-num">{pad(index)}</span>
      <p className="font-mono text-sm font-bold text-accent">{pad(index)}</p>
      {children}
    </article>
  )
}

export function Expertise({ items }) {
  return (
    <section id="expertise" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="01" label="Core Expertise" title="Core Expertise" />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 110}>
              <CardShell index={i}>
                <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-raised text-accent">
                  <Icon name={item.icon} size={22} />
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-fg">{item.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
              </CardShell>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function InfoTile({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-accent">
        <Icon name={icon} size={20} />
      </span>
      <span>
        <span className="block font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">{label}</span>
        <span className="block font-medium text-fg">{value}</span>
      </span>
    </div>
  )
}

export function About({ profile, roadmap }) {
  const { ref: cgpaRef, display: cgpaDisplay } = useCountUp(profile.cgpa, { decimals: 2 })
  return (
    <section id="about" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="02" label="About Me" title="About Me" align="left" />
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <p className="text-lg leading-relaxed text-muted">
              I&apos;m an <strong className="text-fg">AI engineer in Haripur, Pakistan</strong>, studying
              BS Artificial Intelligence at the University of Haripur while shipping products for real
              users and clients.
            </p>
            <p className="mt-5 leading-relaxed text-muted">
              My focus is the unglamorous part of agents: <span className="text-accent">grounding them in
              real data</span>, checking their output with deterministic rules, and making failures honest
              instead of silent. That means LangGraph workflows with specialized nodes, retrieval that cites
              its sources, and FastAPI backends deployed behind CI checks.
            </p>
            <p className="mt-5 leading-relaxed text-muted">
              Currently freelancing and open to remote work: AI agents, RAG assistants on client documents,
              FastAPI backends and AI automation.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <InfoTile icon="pin" label="Location" value={profile.location} />
              <InfoTile icon="cap" label="Education" value={`BS AI (${profile.semester})`} />
              <InfoTile icon="briefcase" label="Experience" value="Freelance AI Engineer" />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div ref={cgpaRef} className="rounded-3xl bg-[#d9dadc] p-8 text-center text-[#2b2d31]">
              <p className="font-mono text-6xl font-bold tracking-tight sm:text-7xl">{cgpaDisplay}</p>
              <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-[0.25em]">Current CGPA / 4.00</p>
              <p className="mt-3 text-sm opacity-80">BS Artificial Intelligence, University of Haripur</p>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16">
          <h3 className="font-heading text-2xl font-bold text-fg">
            <span className="text-accent">$</span> AI Roadmap Mastered
          </h3>
        </Reveal>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {roadmap.map((step, i) => (
            <Reveal key={step.title} delay={i * 90}>
              <CardShell index={i} className="!p-6">
                <h4 className="mt-3 font-heading text-lg font-bold text-fg">{step.title}</h4>
                <p className="mt-1.5 text-sm text-muted">{step.text}</p>
              </CardShell>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Skills({ groups }) {
  return (
    <section id="skills" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="03" label="Technical Skills" title="Technical Skills" />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group, i) => (
            <Reveal key={group.title} delay={(i % 3) * 110}>
              <CardShell index={i} className="flex flex-col">
                <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-raised text-accent">
                  <Icon name={group.icon} size={22} />
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-fg">{group.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{group.text}</p>
                <ul className="mt-5 space-y-2.5">
                  {group.skills.map((skill) => (
                    <li key={skill} className="flex items-center justify-between gap-3 text-[0.95rem] text-fg">
                      <span><span className="mr-2 text-accent" aria-hidden="true">▸</span>{skill}</span>
                      <span className="font-mono text-live" aria-hidden="true">✓</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-auto border-t border-line pt-4 font-mono text-xs text-muted [margin-top:auto]">
                  <span className="block"><span className="text-accent">$</span> {group.skills.length} skills loaded <span className="blink inline-block h-3 w-2 translate-y-0.5 bg-accent" aria-hidden="true" /></span>
                </p>
              </CardShell>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Achievements({ items }) {
  return (
    <section id="achievements" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="06" label="Achievements" title="Achievements" />
        <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 110}>
              <CardShell index={i}>
                <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-raised text-accent">
                  <Icon name="trophy" size={22} />
                </div>
                <h3 className="mt-5 font-heading text-xl font-bold text-fg">{item.title}</h3>
                <p className="mt-2 font-mono text-sm font-semibold uppercase tracking-wide text-accent">{item.placement}</p>
                <p className="mt-1 text-sm text-muted">{item.org}</p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
              </CardShell>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
