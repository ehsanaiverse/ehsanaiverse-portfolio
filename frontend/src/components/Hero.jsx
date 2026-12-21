const BTN = 'inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-medium transition hover:-translate-y-0.5'

function FlowVisual() {
  const nodes = [
    { x: 60, y: 150, label: 'Orchestrator', sub: 'plans the run' },
    { x: 300, y: 60, label: 'RAG', sub: 'retrieves facts' },
    { x: 300, y: 150, label: 'Tools', sub: 'calls APIs' },
    { x: 300, y: 240, label: 'Memory', sub: 'keeps context' },
    { x: 520, y: 150, label: 'Evaluator', sub: 'checks output' },
  ]
  return (
    <svg viewBox="0 0 640 300" role="img" aria-label="Diagram of an agent workflow: an orchestrator routes work to retrieval, tools and memory, then an evaluator checks the output" className="h-auto w-full">
      {[60, 150, 240].map((y) => (
        <path key={y} d={`M166 150 C 215 150, 215 ${y}, 244 ${y}`} fill="none" stroke="var(--c-edge)" strokeWidth="1.5" className="flow-line" />
      ))}
      {[60, 150, 240].map((y) => (
        <path key={y} d={`M356 ${y} C 405 ${y}, 425 150, 464 150`} fill="none" stroke="var(--c-edge)" strokeWidth="1.5" className="flow-line" />
      ))}
      {nodes.map((n, i) => (
        <g key={n.label}>
          <rect x={n.x - 56} y={n.y - 30} width="112" height="60" rx="12" fill="var(--c-surface)" stroke={i === 0 || i === 4 ? 'var(--c-accent)' : 'var(--c-edge)'} strokeWidth="1.5" />
          <circle cx={n.x - 32} cy={n.y - 12} r="4" fill="var(--c-accent)" className="node-pulse" style={{ animationDelay: `${i * 0.45}s` }} />
          <text x={n.x - 22} y={n.y - 7} fontSize="13" fontWeight="600" fill="var(--c-fg)" fontFamily="Inter Tight Variable, sans-serif">{n.label}</text>
          <text x={n.x - 32} y={n.y + 16} fontSize="10.5" fill="var(--c-muted)" fontFamily="JetBrains Mono Variable, monospace">{n.sub}</text>
        </g>
      ))}
    </svg>
  )
}

import SocialIcon from './SocialIcon.jsx'
import ExternalLink from './ExternalLink.jsx'

export default function Hero({ profile, email, socials = [], onAsk }) {
  const [before, after] = profile.headline.split('ship')
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border-[3rem] border-line opacity-40" />
      <div className="shell relative pb-16 pt-14 sm:pt-20 lg:pb-24 lg:pt-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <div className="hero-in mb-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <p className="font-heading text-xl font-semibold">{profile.name}</p>
              <p aria-hidden="true" className="hidden h-5 w-px bg-edge sm:block" />
              <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted">Agents · RAG · Automation</p>
              <ul aria-label="Social links" className="flex items-center gap-1.5">
                {socials.filter((s) => s.url && !s.footerOnly).map((s) => (
                  <li key={s.platform}>
                    <ExternalLink href={s.url} className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:-translate-y-0.5 hover:border-fg">
                      <SocialIcon platform={s.platform} size={17} />
                      <span className="sr-only">{s.platform}</span>
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </div>
            <p className="hero-in mb-6 inline-flex items-center gap-2.5 rounded-full border border-edge px-4 py-1.5 font-mono text-sm text-muted">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent motion-safe:animate-pulse" />
              {profile.availability}
            </p>
            <h1 id="hero-title" className="hero-in hero-in-1 max-w-[14ch] text-balance font-heading text-6xl font-semibold leading-[1.02] tracking-[-0.02em] sm:text-7xl xl:text-8xl">
              {before}<span className="bg-accent px-2 text-accent-fg">ship</span>{after}
            </h1>
            <p className="hero-in hero-in-2 mt-7 max-w-[58ch] text-xl text-muted"><span>{profile.sub}</span> Ask my agent anything about my work — it answers from my project notes, with the trace to prove it.</p>
            <div className="hero-in hero-in-3 mt-9 flex flex-wrap gap-3">
              <button type="button" onClick={onAsk} className={`${BTN} bg-accent text-accent-fg shadow-lg hover:brightness-95`}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                Ask my agent
              </button>
              <a href="#work" className={`${BTN} border border-edge hover:bg-surface`}>View work</a>
              <a href={`mailto:${email}`} className={`${BTN} border border-edge hover:bg-surface`}>Email me</a>
            </div>
            <ul aria-label="What I build" className="hero-in hero-in-4 mt-10 flex flex-wrap gap-2">
              {(profile.services ?? []).map((s) => (
                <li key={s} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-xs text-muted">{s}</li>
              ))}
            </ul>
          </div>
          <div className="hero-in hero-in-2 rounded-3xl border border-edge bg-surface p-6 shadow-xl sm:p-8">
            <p className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-muted">How my agents run</p>
            <FlowVisual />
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted">
              {(profile.approach ?? []).map((a) => (
                <li key={a} className="flex items-start gap-2">
                  <svg className="mt-0.5 shrink-0" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--c-mark)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
