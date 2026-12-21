import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon.jsx'

const RESUME_URL = 'https://raw.githubusercontent.com/ehsanaiverse/ehsanaiverse/main/Ehsan_Ullah_Resume.pdf'

// Ctrl/Cmd+K terminal command palette: jump to sections, ask eu-ai,
// or run a quick action. Arrow keys + Enter, Esc closes.
export default function CommandPalette({ open, onClose, links, email, socials, onAsk }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef(null)

  const commands = useMemo(() => {
    const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    const openUrl = (url) => () => window.open(url, '_blank', 'noopener,noreferrer')
    const social = (name) => socials.find((s) => s.platform === name)?.url
    return [
      ...links.map((l) => ({ id: `go-${l.id}`, label: `Go to ${l.label}`, hint: `#${l.id}`, run: go(l.id) })),
      { id: 'ask', label: 'Ask eu-ai', hint: 'chat assistant', run: onAsk },
      { id: 'resume', label: 'Download Resume', hint: 'pdf', run: openUrl(RESUME_URL) },
      { id: 'email', label: 'Email Ehsan', hint: email, run: () => { window.location.href = `mailto:${email}` } },
      {
        id: 'copy-email', label: copied ? 'Copied ✓' : 'Copy email', hint: email, keepOpen: true,
        run: async () => {
          try { await navigator.clipboard.writeText(email); setCopied(true) } catch { /* clipboard unavailable */ }
        },
      },
      { id: 'github', label: 'GitHub', hint: '@ehsanaiverse', run: openUrl(social('GitHub')) },
      { id: 'linkedin', label: 'LinkedIn', hint: '@ehsanaiverse', run: openUrl(social('LinkedIn')) },
      { id: 'careercopilot', label: 'View CareerCopilot live', hint: 'careercopilot-ai-1kc3.onrender.com', run: openUrl('https://careercopilot-ai-1kc3.onrender.com') },
    ]
  }, [links, email, socials, onAsk, copied])

  const filtered = commands.filter((c) =>
    `${c.label} ${c.hint}`.toLowerCase().includes(query.trim().toLowerCase()))

  // Mounted fresh on each open (App renders it conditionally), so state
  // starts clean; this effect only moves focus into the input.
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])

  if (!open) return null

  const runCommand = (command) => {
    if (!command) return
    command.run()
    if (!command.keepOpen) onClose()
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSelected((s) => Math.min(s + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); runCommand(filtered[selected]) }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[14vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <button type="button" aria-label="Close command palette" onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/70 backdrop-blur-[2px]" />
      <div className="palette-in relative w-full max-w-xl overflow-hidden rounded-lg border border-line bg-[#141110] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <span className="font-mono font-bold text-accent" aria-hidden="true">$</span>
          <label htmlFor="palette-input" className="sr-only">Type a command</label>
          <input id="palette-input" ref={inputRef} value={query} autoComplete="off"
            onChange={(e) => { setQuery(e.target.value); setSelected(0) }}
            onKeyDown={onKeyDown}
            placeholder="type a command — projects, resume, ask…"
            className="min-w-0 flex-1 bg-transparent font-mono text-[0.95rem] text-fg placeholder:text-muted/60 focus:outline-none" />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-muted">esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto py-2" role="listbox" aria-label="Commands">
          {filtered.length === 0 && (
            <li className="px-5 py-4 font-mono text-sm text-muted">no command matches “{query}”</li>
          )}
          {filtered.map((command, i) => (
            <li key={command.id} role="option" aria-selected={i === selected}>
              <button type="button" onClick={() => runCommand(command)} onMouseEnter={() => setSelected(i)}
                className={`flex w-full items-center justify-between gap-4 px-5 py-2.5 text-left font-mono text-sm transition ${i === selected ? 'bg-accent/10 text-fg' : 'text-muted'}`}>
                <span className="flex items-center gap-2.5">
                  <span className={i === selected ? 'text-accent' : 'text-muted/50'} aria-hidden="true">▸</span>
                  {command.label}
                </span>
                <span className="truncate text-xs text-muted/70">{command.hint}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 border-t border-line px-5 py-2.5 font-mono text-[0.65rem] text-muted/80">
          <Icon name="code" size={12} className="text-accent" /> ↑↓ navigate · enter run · esc close
        </p>
      </div>
    </div>
  )
}
