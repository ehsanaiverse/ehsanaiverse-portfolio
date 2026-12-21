import { useEffect, useState } from 'react'

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Types, holds, deletes and cycles through phrases. Static first phrase
// when the visitor prefers reduced motion.
export function useTypewriter(phrases, { typeMs = 65, deleteMs = 35, holdMs = 1800 } = {}) {
  const [text, setText] = useState(() => (reduced() ? (phrases[0] ?? '') : ''))
  useEffect(() => {
    if (reduced() || phrases.length === 0) return undefined
    let phrase = 0
    let char = 0
    let deleting = false
    let timer
    const tick = () => {
      const current = phrases[phrase % phrases.length]
      if (!deleting) {
        char += 1
        setText(current.slice(0, char))
        if (char === current.length) { deleting = true; timer = setTimeout(tick, holdMs); return }
        timer = setTimeout(tick, typeMs)
      } else {
        char -= 1
        setText(current.slice(0, Math.max(char, 0)))
        if (char <= 0) { deleting = false; phrase += 1; timer = setTimeout(tick, 350); return }
        timer = setTimeout(tick, deleteMs)
      }
    }
    timer = setTimeout(tick, 400)
    return () => clearTimeout(timer)
  }, [phrases, typeMs, deleteMs, holdMs])
  return text
}
