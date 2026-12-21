import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

const STATUS_TEXT = {
  waking: 'Agent is waking up…',
  ready: 'Agent is online',
  error: 'Agent is offline — answers from site notes',
}

// Terminal-styled floating chat, wired to the existing /api/ask agent
// through useAskAgent (with its offline fallback answers).
export default function ChatWidget({ agent, status, suggestions }) {
  const [open, setOpen] = useState(false)
  const [showTip, setShowTip] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef(null)
  const busy = agent.state === 'loading' || agent.state === 'waking'

  useEffect(() => {
    const id = setTimeout(() => setShowTip(true), 3500)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])

  const submit = (e) => {
    e.preventDefault()
    if (!draft.trim() || busy) return
    agent.submit(draft)
    setDraft('')
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div role="dialog" aria-label="Ask my agent"
          className="chat-pop flex max-h-[min(34rem,calc(100dvh-7rem))] w-[min(92vw,23.75rem)] flex-col overflow-hidden rounded-lg border border-line bg-card shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line bg-raised/70 px-5 py-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-mono text-sm font-bold text-accent-fg" aria-hidden="true">EU</span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading font-bold text-fg">Ehsan&apos;s Agent</span>
              <span role="status" className="flex items-center gap-1.5 text-xs text-muted">
                <span className={`inline-block h-2 w-2 rounded-full ${status === 'ready' ? 'bg-live' : 'bg-accent'}`} aria-hidden="true" />
                {STATUS_TEXT[status]}
              </span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-muted transition hover:bg-surface hover:text-fg">
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-line bg-raised px-4 py-3 text-sm leading-relaxed text-fg">
              <span className="font-mono text-accent">$</span> Salam! Ask me anything about Ehsan&apos;s work, projects or availability.
            </div>
            {agent.question && (
              <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-md bg-accent px-4 py-3 text-sm font-medium leading-relaxed text-accent-fg">
                {agent.question}
              </div>
            )}
            {busy && (
              <p className="font-mono text-sm text-muted">
                <span className="text-accent">$</span> {agent.state === 'waking' ? 'waking the agent…' : 'thinking…'}
                <span className="blink ml-1 inline-block h-3.5 w-2 translate-y-0.5 bg-accent" aria-hidden="true" />
              </p>
            )}
            {agent.answer && !busy && (
              <div aria-live="polite" className="max-w-[92%] rounded-2xl rounded-tl-md border border-line bg-raised px-4 py-3 text-sm leading-relaxed text-fg">
                {agent.offline && <p className="mb-2 font-mono text-xs text-accent">Offline answer from site notes — the agent did not run.</p>}
                {agent.answer}
              </div>
            )}
            {!agent.question && (
              <div className="flex flex-wrap gap-2">
                {suggestions.slice(0, 4).map((q) => (
                  <button key={q} type="button" onClick={() => agent.submit(q)}
                    className="rounded-full border border-line bg-page/60 px-3.5 py-2 text-left text-xs text-muted transition hover:border-accent hover:text-accent">
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={submit} className="flex items-center gap-2 border-t border-line px-4 py-3">
            <label htmlFor="chat-question" className="sr-only">Your question</label>
            <input id="chat-question" ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about my work…" autoComplete="off"
              className="min-h-11 flex-1 rounded-xl border border-line bg-page/70 px-4 text-sm text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none" />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Send question"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg transition hover:brightness-110 disabled:opacity-40">
              <Icon name="send" size={17} />
            </button>
          </form>
          <p className="border-t border-line px-5 py-2.5 text-center font-mono text-[0.65rem] text-muted">
            grounded in portfolio.json · says so when it doesn&apos;t know
          </p>
        </div>
      )}
      {!open && showTip && (
        <div className="chat-pop chat-tip max-w-[16rem] rounded-lg border border-accent/45 bg-card px-5 py-3.5 text-center font-mono text-[0.82rem] leading-relaxed text-fg shadow-xl">
          <span className="text-accent">$</span> hi! I&apos;m <span className="text-accent">eu-ai</span> — ask me anything about Ehsan
          <span className="blink ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-accent" aria-hidden="true" />
        </div>
      )}
      <button type="button" onClick={() => { setShowTip(false); setOpen(!open) }}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'} aria-expanded={open}
        className="fab-in relative flex min-h-14 items-center gap-2.5 rounded-full bg-accent px-6 font-mono font-semibold text-accent-fg shadow-2xl transition hover:brightness-110">
        <Icon name={open ? 'close' : 'chat'} size={20} />
        {open ? 'Close' : 'Ask Me Anything'}
        {!open && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white font-mono text-xs font-bold text-[#232428] shadow">1</span>
        )}
      </button>
    </div>
  )
}
