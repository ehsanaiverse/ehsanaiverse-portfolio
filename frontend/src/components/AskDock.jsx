import { useEffect, useRef } from 'react'
import AgentChat from './AgentChat.jsx'
import { useOutOfView } from '../hooks/useOutOfView.js'

const FOCUSABLE = 'button, input, a[href], [tabindex]:not([tabindex="-1"])'

// Floating "Ask my agent" button, shown after the hero scrolls away. It opens the same chat
// (shared `agent` state) in a side panel on desktop and a bottom sheet on mobile.
// No transitions or animations, so reduced-motion needs no special case.
export default function AskDock({ agent, status, open, onOpenChange }) {
  const heroGone = useOutOfView('hero')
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
      {(heroGone || open) && (
        <button
          ref={buttonRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => onOpenChange(!open)}
          className="fixed bottom-5 right-5 z-30 min-h-11 rounded-md border border-accent bg-accent px-5 font-medium text-accent-fg shadow-md hover:brightness-95"
        >
          Ask my agent
        </button>
      )}
      {open && (
        <>
          <div aria-hidden="true" onClick={close} className="fixed inset-0 z-40 bg-black/40" />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-dock-title"
            onKeyDown={onKeyDown}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-lg border-t border-edge bg-page p-4 md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[30rem] md:rounded-none md:border-l md:border-t-0"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="ask-dock-title" className="font-heading text-xl font-semibold">
                Ask my agent
              </h2>
              <button type="button" onClick={close} className="min-h-11 rounded-md border border-edge px-4 font-medium">
                Close
              </button>
            </div>
            <AgentChat agent={agent} status={status} live={false} heading={false} />
          </div>
        </>
      )}
    </>
  )
}
