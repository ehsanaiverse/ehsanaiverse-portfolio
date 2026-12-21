import { useState } from 'react'
import Icon from './Icon.jsx'
import { projectsForSkill } from '../data/skillProjects.js'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'
import { useCountUp } from '../hooks/useCountUp.js'

const pad = (n) => String(n + 1).padStart(2, '0')

// Reference card anatomy: flat dark card, small radius, icon square left
// with the accent index above the title, big cropped ghost numeral.
function CardShell({ index, icon, title, children, className = '' }) {
  return (
    <article className={`term-card h-full rounded-md border border-line bg-card p-6 ${className}`}>
      <span aria-hidden="true" className="ghost-num">{pad(index)}</span>
      <div className="relative flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line bg-raised/50 text-accent">
          <Icon name={icon} size={20} />
        </span>
        <span className="min-w-0">
          <span className="block font-mono text-[0.7rem] font-bold tracking-[0.2em] text-accent">{pad(index)}</span>
          <h3 className="font-heading text-lg font-bold leading-snug text-fg">{title}</h3>
        </span>
      </div>
      {children}
    </article>
  )
}

export function Expertise({ items }) {
  return (
    <section id="expertise" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="01" label="Core Expertise" title="Core Expertise" />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 110}>
              <CardShell index={i} icon={item.icon} title={item.title}>
                <p className="relative mt-5 text-[0.92rem] leading-relaxed text-muted">{item.text}</p>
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
    <div className="flex items-center gap-4 rounded-md border border-line bg-card px-5 py-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line bg-raised/50 text-accent">
        <Icon name={icon} size={20} />
      </span>
      <span>
        <span className="block font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">{label}</span>
        <span className="block font-semibold text-fg">{value}</span>
      </span>
    </div>
  )
}

const ROADMAP_ICONS = ['code', 'layers', 'bot', 'search', 'network', 'cloud']

export function About({ profile, roadmap }) {
  const { ref: cgpaRef, display: cgpaDisplay } = useCountUp(profile.cgpa, { decimals: 2 })
  return (
    <section id="about" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="02" label="About Me" title="About Me" align="left" />
        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-[1.55fr_1fr]">
          <Reveal>
            <div className="flex h-full flex-col justify-center rounded-md border border-line bg-card p-8 sm:p-11">
              {(profile.aboutParagraphs ?? []).map((segments, i) => (
                <p
                  key={i}
                  className={`${i > 0 ? 'mt-6 ' : ''}text-[1.1875rem] leading-[1.75] text-muted sm:text-xl sm:leading-[1.75]`}
                >
                  {segments.map((seg, j) =>
                    seg.b ? (
                      <strong key={j} className="font-bold text-fg">{seg.t}</strong>
                    ) : (
                      <span key={j}>{seg.t}</span>
                    ),
                  )}
                </p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={120} className="flex flex-col gap-4">
            <InfoTile icon="pin" label="Location" value={profile.location} />
            <InfoTile icon="cap" label="Education" value={`BS AI (${profile.semester})`} />
            <InfoTile icon="briefcase" label="Experience" value="Freelance AI Engineer" />
            <div ref={cgpaRef} className="flex-1 rounded-md bg-[#e8e6e1] p-7 text-center text-[#232428]">
              <p className="font-mono text-6xl font-bold tracking-tight">{cgpaDisplay}</p>
              <p className="mt-2 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#8a6d1f]">Current CGPA</p>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16 flex items-center gap-6">
          <h3 className="shrink-0 font-heading text-2xl font-bold text-fg">AI Roadmap</h3>
          <span aria-hidden="true" className="h-px flex-1 bg-line" />
        </Reveal>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {roadmap.map((step, i) => (
            <Reveal key={step.title} delay={i * 90}>
              <CardShell index={i} icon={ROADMAP_ICONS[i % ROADMAP_ICONS.length]} title={step.title}>
                <p className="relative mt-4 text-sm text-muted">{step.text}</p>
              </CardShell>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Skills({ groups, projects = [], selectedSkill, onSkillSelect }) {
  const [note, setNote] = useState('')
  const pick = (skill) => {
    if (projectsForSkill(skill, projects).length > 0) {
      setNote('')
      onSkillSelect?.(skill)
    } else {
      setNote(`$ ${skill} — in the stack, no featured project showcases it yet.`)
    }
  }
  return (
    <section id="skills" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="03" label="Technical Skills" title="Technical Skills"
          sub="Tap a skill to see which featured projects use it." />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group, i) => (
            <Reveal key={group.title} delay={(i % 3) * 110}>
              <CardShell index={i} icon={group.icon} title={group.title} className="flex flex-col">
                <p className="relative mt-5 text-sm leading-relaxed text-muted">{group.text}</p>
                <ul className="relative mt-6 space-y-3">
                  {group.skills.map((skill) => {
                    const matches = projectsForSkill(skill, projects)
                    const selected = selectedSkill === skill
                    return (
                      <li key={skill}>
                        <button type="button" onClick={() => pick(skill)} aria-pressed={selected}
                          title={matches.length ? `Show projects using ${skill}` : `${skill} — no featured project yet`}
                          className={`flex w-full items-baseline rounded px-1 py-0.5 text-left font-mono text-[0.88rem] transition hover:bg-accent/10 hover:text-accent ${selected ? 'bg-accent/10 text-accent' : 'text-fg'}`}>
                          <span className="mr-2.5 text-accent" aria-hidden="true">▸</span>
                          <span>{skill}</span>
                          <span className="leader" aria-hidden="true" />
                          <span className="text-accent" aria-hidden="true">✓</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <p className="relative mt-auto pt-6 font-mono text-xs text-muted">
                  <span className="text-accent">$</span> {group.skills.length} skills loaded{' '}
                  <span className="blink inline-block h-3 w-2 translate-y-0.5 bg-accent" aria-hidden="true" />
                </p>
              </CardShell>
            </Reveal>
          ))}
        </div>
        {note && <p role="status" className="mt-6 text-center font-mono text-sm text-muted">{note}</p>}
      </div>
    </section>
  )
}

export function Achievements({ items }) {
  return (
    <section id="achievements" className="py-24 sm:py-28">
      <div className="shell">
        <SectionHeader index="06" label="Achievements" title="Achievements" />
        <div className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-2">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 110}>
              <CardShell index={i} icon="trophy" title={item.title}>
                <p className="relative mt-5">
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-accent/50 px-2.5 py-1 font-mono text-[0.7rem] font-semibold uppercase tracking-wider text-accent">
                    <Icon name="trophy" size={12} /> {item.placement}
                  </span>
                </p>
                <p className="relative mt-3.5 flex items-center gap-1.5 text-sm text-muted">
                  <Icon name="pin" size={14} className="shrink-0 text-accent" /> {item.org}
                </p>
                <p className="relative mt-3 text-[0.92rem] leading-relaxed text-muted">{item.text}</p>
              </CardShell>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
