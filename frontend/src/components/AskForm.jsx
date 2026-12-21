import { useId, useRef, useState } from 'react'

export default function AskForm({ suggestions, onSubmit, busy }) {
  const inputId = useId()
  const messageId = useId()
  const inputRef = useRef(null)
  const [value, setValue] = useState('')
  const [empty, setEmpty] = useState(false)

  function send(text) {
    if (busy) return
    if (!text.trim()) {
      setEmpty(true)
      inputRef.current?.focus()
      return
    }
    onSubmit(text.trim())
  }

  function pick(suggestion) {
    if (busy) return
    setValue(suggestion)
    setEmpty(false)
    send(suggestion)
  }

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          send(value)
        }}
      >
        <label htmlFor={inputId} className="block font-medium">
          Your question
        </label>
        <div className="mt-2 flex items-center gap-2">
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            maxLength={500}
            value={value}
            aria-invalid={empty || undefined}
            aria-describedby={empty ? messageId : undefined}
            onChange={(event) => {
              setValue(event.target.value)
              setEmpty(false)
            }}
            placeholder="Type your question…" className="min-h-12 w-full rounded-full border border-edge bg-surface px-5 py-2 text-base"
          />
          <button
            type="submit"
            aria-disabled={busy}
            aria-label="Ask the agent"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-accent-fg transition hover:scale-105 hover:brightness-95 aria-disabled:cursor-progress aria-disabled:opacity-80"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21.85 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z" /></svg>
          </button>
        </div>
        {empty && (
          <p id={messageId} role="alert" className="mt-2 text-sm">
            Enter a question first.
          </p>
        )}
      </form>
      <ul className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              aria-disabled={busy}
              onClick={() => pick(suggestion)}
              className="min-h-11 rounded-full border border-edge px-4 py-2 text-left text-sm transition hover:border-fg hover:bg-surface aria-disabled:cursor-progress"
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
