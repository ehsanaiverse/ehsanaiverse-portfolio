import { useEffect, useState } from 'react'

// True once the element with this id has scrolled out of the viewport.
export function useOutOfView(id) {
  const [out, setOut] = useState(false)

  useEffect(() => {
    const element = document.getElementById(id)
    if (!element) return undefined
    const observer = new IntersectionObserver((entries) => setOut(!entries.at(-1).isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [id])

  return out
}
