import { useId, useRef, useState } from 'react'
import ThemeToggle from './ThemeToggle.jsx'

export default function Navbar({ name, theme, onToggleTheme, links, active }) {
  const listId = useId()
  const buttonRef = useRef(null)
  const [open, setOpen] = useState(false)

  function onKeyDown(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  return (
    <header onKeyDown={onKeyDown} className="sticky top-0 z-20 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="shell flex h-[4.5rem] items-center gap-3">
        <a href="#hero" className="mr-auto flex items-center gap-2.5 font-heading text-lg font-semibold">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg bg-accent font-heading text-base font-bold text-accent-fg">E</span><span className="hidden min-[480px]:inline">{name}</span>
        </a>
        <nav aria-label="Primary">
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((v) => !v)}
            className="min-h-11 rounded-md border border-edge px-4 font-medium md:hidden"
          >
            Menu
          </button>
          <ul
            id={listId}
            aria-label="Sections"
            className={`${open ? 'block' : 'hidden'} absolute inset-x-0 top-full border-b border-line bg-page px-5 py-2 md:static md:flex md:gap-1 md:border-0 md:p-0`}
          >
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                  className="link-slide flex min-h-11 items-center px-3 aria-[current=true]:font-semibold"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="/resume.pdf" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-medium text-accent-fg transition hover:-translate-y-0.5">Resume</a>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  )
}
