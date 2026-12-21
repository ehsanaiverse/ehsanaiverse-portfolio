const OFFLINE_LABEL = 'Offline answer from my site notes. The agent did not answer.'

// The model sometimes answers in markdown. Show it as plain text.
const plain = (text) => text.replace(/\*\*/g, '').replace(/^[ \t]*[*-][ \t]+/gm, '• ')

// The live region is always mounted so screen readers announce its changes.
// It must not use role="status": the page already has one for the agent status.
function content({ state, question, answer, offline }) {
  if (state === 'idle') return null
  return (
    <>
      <p className="border-l-2 border-edge pl-3 text-sm text-muted">{question}</p>
      {state === 'waking' && (
        <p className="mt-3">Waking the agent. This can take up to a minute. Your question will send when it is ready.</p>
      )}
      {state === 'loading' && (
        <p className="mt-3 flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-full border-2 border-mark motion-safe:animate-pulse" />
          Asking the agent…
        </p>
      )}
      {(state === 'answer' || state === 'error') && (
        <>
          {offline && <p className="mt-3 text-sm text-muted">{OFFLINE_LABEL}</p>}
          <p data-answer className="mt-2 max-w-[65ch] whitespace-pre-line text-lg">
            {plain(answer)}
          </p>
        </>
      )}
    </>
  )
}

export default function AnswerPanel(props) {
  return (
    <div className="mt-6">
      {props.state === 'error' && (
        <p role="alert" className="mb-3 flex items-center gap-2 border-l-4 border-fg pl-3 font-medium">
          <span aria-hidden="true">×</span>
          {props.error}
        </p>
      )}
      <div aria-live="polite" aria-atomic="true">
        {content(props)}
      </div>
    </div>
  )
}
