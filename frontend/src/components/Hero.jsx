import Icon from './Icon.jsx'
import GitHubStats from './GitHubStats.jsx'
import { useTypewriter } from '../hooks/useTypewriter.js'
import { useCountUp } from '../hooks/useCountUp.js'

function Stat({ stat }) {
  const { ref, display } = useCountUp(stat.value, { decimals: stat.decimals ?? 0 })
  return (
    <div ref={ref} className="px-4 py-6 text-center">
      <p className="font-mono text-3xl font-bold text-fg sm:text-4xl">
        {display}<span className="text-accent">{stat.suffix}</span>
      </p>
      <p className="mt-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">{stat.label}</p>
    </div>
  )
}

export default function Hero({ profile, stats, booted }) {
  const role = useTypewriter(profile.roles)
  const anim = (n) => (booted ? `hero-in hero-in-${n}` : 'opacity-0')
  return (
    <section id="home" className="relative overflow-hidden pt-36 pb-20 sm:pt-44">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgb(255 201 60 / 0.35), transparent)' }} />
      <div className="shell relative mx-auto max-w-[56rem] text-center">
        <p className={`${anim(1)} inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/80 px-4 py-2 font-mono text-xs text-fg sm:text-sm`}>
          <span className="pulse-dot inline-block h-2.5 w-2.5 rounded-full bg-live" aria-hidden="true" />
          $status: open_to_work
        </p>
        <p className={`${anim(2)} mt-8 font-mono text-sm text-muted`}>
          <span className="text-accent">$</span> whoami
        </p>
        <h1 className={`${anim(3)} mt-3 font-heading text-5xl font-bold leading-[1.05] tracking-tight text-fg sm:text-7xl`}>
          {profile.name}
        </h1>
        <p className={`${anim(4)} mt-5 min-h-[2.2rem] font-mono text-xl text-accent sm:text-2xl`} aria-label={profile.roles[0]}>
          <span aria-hidden="true"><span className="text-muted">$</span> {role}<span className="blink ml-1 inline-block h-5 w-2.5 translate-y-0.5 bg-accent" /></span>
        </p>
        <p className={`${anim(5)} mx-auto mt-5 max-w-2xl font-mono text-sm leading-relaxed text-muted sm:text-base`}>
          <span className="text-accent">#</span> {profile.comment}
        </p>
        <div className={`${anim(6)} mt-9 flex flex-wrap items-center justify-center gap-4`}>
          <a href="#projects" className="group inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-accent px-7 font-mono font-semibold text-accent-fg transition hover:brightness-110">
            View My Work
            <Icon name="arrow" size={18} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="https://raw.githubusercontent.com/ehsanaiverse/ehsanaiverse/main/Ehsan_Ullah_Resume.pdf" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2.5 rounded-xl border border-edge bg-surface/60 px-7 font-mono font-semibold text-fg transition hover:border-accent hover:text-accent">
            <Icon name="download" size={18} />
            Download Resume
          </a>
        </div>
        <div className="mt-16 grid grid-cols-2 border-t border-line sm:grid-cols-4 sm:divide-x sm:divide-line">
          {stats.map((stat) => <Stat key={stat.label} stat={stat} />)}
        </div>
        <GitHubStats />
      </div>
    </section>
  )
}
