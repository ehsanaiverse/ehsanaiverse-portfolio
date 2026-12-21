import { useEffect, useState } from 'react'

const LINES = [
  'booting ehsanaiverse',
  'loading agent workflows',
  'mounting rag pipelines',
  'status: open_to_work',
]

// Boot sequence overlay: lines appear one by one, then it fades out.
// Click / any key skips it; reduced motion skips it entirely.
export default function Preloader({ onDone }) {
  const [shown, setShown] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { onDone(); return undefined }
    const timers = LINES.map((_, i) => setTimeout(() => setShown(i + 1), 220 * (i + 1)))
    const leave = setTimeout(() => setLeaving(true), 220 * LINES.length + 380)
    const done = setTimeout(onDone, 220 * LINES.length + 780)
    const skip = () => { setLeaving(true); setTimeout(onDone, 200) }
    window.addEventListener('keydown', skip, { once: true })
    return () => { timers.forEach(clearTimeout); clearTimeout(leave); clearTimeout(done); window.removeEventListener('keydown', skip) }
  }, [onDone])

  return (
    <div
      data-testid="preloader"
      onClick={() => { setLeaving(true); setTimeout(onDone, 200) }}
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-[#141518] ${leaving ? 'boot-out' : ''}`}
      aria-hidden="true"
    >
      <div className="w-[min(90vw,26rem)] font-mono text-sm sm:text-base">
        {LINES.slice(0, shown).map((line) => (
          <p key={line} className="py-1 text-fg">
            <span className="text-accent">$</span> {line} <span className="text-live">✓</span>
          </p>
        ))}
        <p className="py-1"><span className="text-accent">$</span> <span className="blink inline-block h-4 w-2.5 translate-y-0.5 bg-accent" /></p>
        <p className="mt-4 text-xs text-muted">click or press any key to skip</p>
      </div>
    </div>
  )
}
