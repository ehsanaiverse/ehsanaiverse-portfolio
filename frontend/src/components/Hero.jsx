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
      className={`h-3 w-3 rounded-full border-2 border-mark ${kind === 'dot' ? 'bg-mark' : ''}`}
    />
  )
}

export default function Hero({ profile, status, children }) {
  const { text, mark } = STATUS[status]
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-5xl px-5 py-16 sm:py-24">
      <div aria-hidden="true" className="mb-6 h-1 w-12 bg-accent" />
      <h1
        id="hero-title"
        className="max-w-[16ch] text-balance font-heading text-5xl font-semibold leading-[1.05] tracking-[-0.01em] sm:text-7xl"
      >
        Ask my agent anything about my work
      </h1>
      <p className="mt-6 max-w-[60ch] text-lg text-muted">{profile.about}</p>
      <p className="mt-2 max-w-[60ch] text-lg text-muted">{profile.availability}</p>
      <p role="status" className="mt-10 flex items-center gap-3 font-mono text-sm text-muted">
        <StatusMark kind={mark} />
        <span>{text}</span>
      </p>
      {children}
    </section>
  )
}
