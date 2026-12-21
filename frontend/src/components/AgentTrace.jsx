// The raw steps the agent returned, shown all at once and verbatim.
export default function AgentTrace({ steps }) {
  if (!Array.isArray(steps)) return null
  const lines = steps.filter((step) => typeof step === 'string')
  return (
    <div data-trace className="rounded-md border border-edge bg-surface p-4 font-mono text-sm">
      {lines.length === 0 ? (
        <p className="text-muted">The agent did not answer, so there is no trace.</p>
      ) : (
        <ol aria-label="Agent trace" className="space-y-1 break-words">
          {lines.map((line, index) => (
            <li key={index}>
              <span aria-hidden="true" className="text-muted">
                {'> '}
              </span>
              {line}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
