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
    <div className="rounded-md border border-edge bg-surface p-4 sm:p-6">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          send(value)
        }}
      >
        <label htmlFor={inputId} className="block font-medium">
          Your question
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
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
            className="min-h-11 w-full rounded-md border border-edge bg-page px-4 py-2 text-base"
          />
          <button
            type="submit"
            aria-disabled={busy}
            className="min-h-11 shrink-0 rounded-md bg-accent px-5 py-2 font-medium text-accent-fg aria-disabled:cursor-progress aria-disabled:opacity-80"
          >
            Ask the agent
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
              className="min-h-11 rounded-md border border-edge px-3 py-2 text-left text-sm hover:border-fg aria-disabled:cursor-progress"
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
