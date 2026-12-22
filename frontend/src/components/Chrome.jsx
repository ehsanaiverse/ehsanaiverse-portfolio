import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import SocialIcon from './SocialIcon.jsx'
import ExternalLink from './ExternalLink.jsx'

export function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent">
      <div className="h-full bg-accent" style={{ width: `${progress * 100}%` }} />
    </div>
  )
}

export const Logo = () => (
  <span className="font-mono text-lg font-bold tracking-tight text-fg">
    <span className="text-accent">~/</span>eu<span className="text-accent">_</span>
  </span>
)

export function Navbar({ links, active, onOpenPalette }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <a href="#home" aria-label="Ehsan Ullah — home" className="shrink-0"><Logo /></a>
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? 'true' : undefined}
              className={`link-slide font-mono text-sm transition-colors hover:text-fg ${active === link.id ? 'text-fg' : 'text-muted'}`}>
              {link.label}
            </a>
          ))}
        </nav>
        <button type="button" onClick={onOpenPalette} aria-label="Open command palette"
          className="hidden shrink-0 items-center gap-2 rounded-md border border-line px-3 py-1.5 font-mono text-xs text-muted transition hover:border-accent hover:text-accent lg:inline-flex">
          <span aria-hidden="true">$</span> commands
          <kbd className="rounded border border-line px-1.5 py-0.5 text-[0.65rem]">Ctrl K</kbd>
        </button>
        <button type="button" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line text-fg lg:hidden"
          aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-line bg-page px-5 py-3 lg:hidden">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 font-mono text-base text-fg hover:bg-surface">
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}

// Fixed left rail, appears after the hero scrolls away. Desktop only.
export function SocialRail({ socials, email }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.65)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const items = [
    ...socials,
    { platform: 'Email', url: `mailto:${email}` },
  ]
  return (
    <div aria-hidden={!visible}
      className={`fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-500 xl:flex ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
      <span aria-hidden="true" className="h-16 w-px bg-line" />
      {items.map((s) => (
        <ExternalLink key={s.platform} href={s.url} context={s.platform}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-accent/35 bg-card/90 text-fg transition hover:border-accent hover:text-accent">
          <SocialIcon platform={s.platform} size={19} />
          <span className="sr-only">{s.platform}</span>
        </ExternalLink>
      ))}
      <span aria-hidden="true" className="h-16 w-px bg-line" />
    </div>
  )
}

function useKarachiClock() {
  const format = () =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Karachi',
    }).format(new Date()) + ' PKT'
  const [time, setTime] = useState(format)
  useEffect(() => {
    const tick = () => setTime(format())
    const id = setInterval(tick, 30000)
    return () => clearInterval(id)
  }, [])
  return time
}

export function Footer({ profile, socials, email, links, agentStatus = 'ready' }) {
  const year = new Date().getFullYear()
  const clock = useKarachiClock()
  const connect = socials.filter((s) => ['GitHub', 'LinkedIn', 'Instagram', 'Facebook'].includes(s.platform))
  const iconItems = [...connect, { platform: 'Email', url: `mailto:${email}` }]
  const agentLabel = agentStatus === 'ready' ? 'online' : agentStatus === 'waking' ? 'waking up' : 'offline'
  const heading = 'font-mono text-[0.8rem] font-bold tracking-widest text-accent'
  const statusRow = 'flex items-center justify-between gap-4 text-sm'
  return (
    <footer data-testid="site-footer" className="relative overflow-hidden border-t border-line bg-surface/40">
      <span aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-4 select-none font-mono text-[9rem] font-bold leading-none text-fg/[0.04]">
        eu_
      </span>
      <div className="shell relative pb-8 pt-14">
        <div className="flex flex-wrap items-start justify-between gap-8 border-b border-line pb-10">
          <div>
            <span className="font-mono text-3xl font-bold tracking-tight text-fg">
              ~/eu<span className="text-accent">_</span>
            </span>
            <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-muted">
              AI Engineer building multi-agent systems, RAG pipelines and LLM applications that ship.
            </p>
            <p className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-line px-3.5 py-1.5 text-[0.82rem] text-fg">
              <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              Available for freelance &amp; remote work
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-sm text-accent">$ ./hire-ehsan --start</p>
            <a href="#contact"
              className="mt-3 inline-block rounded-md bg-accent px-5 py-2.5 font-semibold text-accent-fg transition hover:-translate-y-0.5">
              Start a project →
            </a>
          </div>
        </div>

        <div className="grid gap-10 border-b border-line py-10 sm:grid-cols-3">
          <nav aria-label="Footer">
            <h3 className={heading}>[ NAVIGATE ]</h3>
            <ul className="mt-4 space-y-2.5">
              {links.map((l) => (
                <li key={l.id}><a href={`#${l.id}`} className="text-sm text-muted transition hover:text-accent">{l.label}</a></li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className={heading}>[ CONNECT ]</h3>
            <ul className="mt-4 space-y-2.5">
              {connect.map((s) => (
                <li key={s.platform}>
                  <ExternalLink href={s.url} context={s.platform} className="text-sm text-muted transition hover:text-accent">
                    {s.platform} <span aria-hidden="true">↗</span>
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={heading}>[ SYSTEM STATUS ]</h3>
            <div className="mt-4 space-y-2.5">
              <p className={statusRow}><span className="text-muted">eu-ai agent</span>
                <span className="font-medium text-fg">
                  <span aria-hidden="true" className={agentStatus === 'ready' ? 'text-accent' : 'text-muted'}>● </span>
                  {agentLabel}
                </span></p>
              <p className={statusRow}><span className="text-muted">Location</span>
                <span className="font-medium text-fg">{profile.location}</span></p>
              <p className={statusRow}><span className="text-muted">Local time</span>
                <span className="font-mono font-medium text-fg" data-testid="footer-clock">{clock}</span></p>
              <p className={statusRow}><span className="text-muted">Command palette</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.7rem] text-fg">Ctrl + K</kbd></p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <p className="font-mono text-xs text-muted">© {year} {profile.name} · {profile.brand}</p>
          <p className="font-mono text-xs text-muted">built with React + FastAPI</p>
          <div className="flex items-center gap-2">
            {iconItems.map((s) => (
              <ExternalLink key={s.platform} href={s.url} context={s.platform}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-fg transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">
                <SocialIcon platform={s.platform} size={18} />
                <span className="sr-only">{s.platform}</span>
              </ExternalLink>
            ))}
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-mono text-xs text-accent transition hover:-translate-y-0.5">
            ↑ back to top
          </button>
        </div>
      </div>
    </footer>
  )
}
