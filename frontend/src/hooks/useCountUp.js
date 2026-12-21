import { useEffect, useRef, useState } from 'react'

// Counts 0 -> target once, when the element first enters the viewport.
export function useCountUp(target, { duration = 1700, decimals = 0 } = {}) {
  const ref = useRef(null)
  const [value, setValue] = useState(0)
  useEffect(() => {
    const el = ref.current
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!el || reduced || typeof IntersectionObserver === 'undefined') { setValue(target); return undefined }
    let raf
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      const start = performance.now()
      const step = (now) => {
        const t = Math.min((now - start) / duration, 1)
        setValue(target * (1 - Math.pow(1 - t, 3)))
        if (t < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.35 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [target, duration])
  return { ref, display: value.toFixed(decimals) }
}
