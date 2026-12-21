const STATUS = {
  waking: { text: 'Agent is waking up. The first reply can take up to a minute.', mark: 'ring' },
  ready: { text: 'Agent is online.', mark: 'dot' },
  error: { text: 'Agent is offline. Email me and I will reply directly.', mark: 'cross' },
}

function StatusMark({ kind }) {
  if (kind === 'cross') {
    return <span aria-hidden="true" className="w-3 text-center leading-none text-mark">×</span>
  }
  return (
    <span
      aria-hidden="true"
      className={`h-3 w-3 shrink-0 rounded-full border-2 border-mark ${kind === 'dot' ? 'bg-mark' : ''}`}
    />
  )
}

// The page has one live status. A second view of the chat passes live={false}.
export default function AgentStatus({ status, live = true }) {
  const { text, mark } = STATUS[status]
  return (
    <p role={live ? 'status' : undefined} className="flex items-center gap-3 font-mono text-sm text-muted">
      <StatusMark kind={mark} />
      <span>{text}</span>
    </p>
  )
}
