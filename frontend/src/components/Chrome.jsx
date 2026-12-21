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
    ...socials.filter((s) => !s.footerOnly && s.platform !== 'Discord'),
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

export function Footer({ profile, socials, email, links }) {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="shell grid gap-10 py-14 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">{profile.tagline}</p>
          <p className="mt-4 flex items-center gap-2 font-mono text-sm text-fg">
            <span className="pulse-dot inline-block h-2.5 w-2.5 rounded-full bg-live" aria-hidden="true" />
            Available for work
          </p>
        </div>
        <nav aria-label="Footer">
          <h3 className="font-mono text-sm font-semibold uppercase tracking-widest text-fg">Navigation</h3>
          <ul className="mt-4 space-y-2.5">
            {links.map((l) => (
              <li key={l.id}><a href={`#${l.id}`} className="text-sm text-muted transition hover:text-accent">{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="font-mono text-sm font-semibold uppercase tracking-widest text-fg">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-center gap-2.5"><Icon name="mail" size={16} className="text-accent" />
              <a href={`mailto:${email}`} className="transition hover:text-accent">{email}</a></li>
            <li className="flex items-center gap-2.5"><Icon name="pin" size={16} className="text-accent" />{profile.location}</li>
            <li className="flex items-center gap-2.5"><Icon name="cap" size={16} className="text-accent" />BS AI, University of Haripur</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-5">
          <p className="font-mono text-xs text-muted">© {year} {profile.name} · {profile.brand}</p>
          <div className="flex items-center gap-2">
            {[...socials, { platform: 'Email', url: `mailto:${email}` }].map((s) => (
              <ExternalLink key={s.platform} href={s.url} context={s.platform}
                className="flex h-10 w-10 items-center justify-center rounded-md text-fg transition hover:bg-card hover:text-accent">
                <SocialIcon platform={s.platform} size={18} />
                <span className="sr-only">{s.platform}</span>
              </ExternalLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
