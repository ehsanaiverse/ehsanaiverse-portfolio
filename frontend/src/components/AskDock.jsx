import { useEffect, useRef } from 'react'
import AgentChat from './AgentChat.jsx'

const FOCUSABLE = 'button, input, a[href], [tabindex]:not([tabindex="-1"])'

// Floating chat assistant: a circular button in the bottom-right corner opens a chat
// panel (bottom sheet on mobile). One shared conversation state with the hero CTA.
export default function AskDock({ agent, status, open, onOpenChange }) {
  const buttonRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (open) dialogRef.current?.querySelector('input')?.focus()
  }, [open])

  function close() {
    onOpenChange(false)
    buttonRef.current?.focus()
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
      return
    }
    if (event.key !== 'Tab') return
    const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)]
    const edge = event.shiftKey ? items[0] : items.at(-1)
    if (document.activeElement === edge) {
      event.preventDefault()
      items[event.shiftKey ? items.length - 1 : 0].focus()
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Open chat assistant"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className="fab-in fixed bottom-6 right-6 z-30 grid h-16 w-16 place-items-center rounded-full bg-accent text-accent-fg shadow-2xl transition hover:scale-105 hover:brightness-95"
      >
        {open ? (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
        )}
        <span aria-hidden="true" className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-page bg-fg" />
      </button>
      {open && (
        <>
          <div aria-hidden="true" onClick={close} className="fixed inset-0 z-40 bg-black/45" />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-dock-title"
            onKeyDown={onKeyDown}
            className="chat-pop fixed inset-x-3 bottom-24 z-50 flex max-h-[78vh] flex-col overflow-hidden rounded-3xl border border-edge bg-page shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[26.5rem]"
          >
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-accent-fg">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="8" width="16" height="12" rx="2" /><path d="M12 8V4M8 4h8" /><circle cx="9" cy="14" r="1" fill="currentColor" /><circle cx="15" cy="14" r="1" fill="currentColor" /></svg>
              </span>
              <div className="mr-auto">
                <h2 id="ask-dock-title" className="font-heading text-lg font-semibold leading-tight">Ask my agent</h2>
                <p className="text-sm text-muted">Answers from my project notes</p>
              </div>
              <button type="button" aria-label="Close chat" onClick={close} className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">
              <AgentChat agent={agent} status={status} heading={false} />
            </div>
          </div>
        </>
      )}
    </>
  )
}
