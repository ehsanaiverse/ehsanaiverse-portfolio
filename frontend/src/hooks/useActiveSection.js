import { useEffect, useState } from 'react'

// A section is "active" while it is in a band under the sticky header, over the
// upper half of the viewport. When several are, the lowest one on the page wins.
const BAND = '-80px 0px -45% 0px'

export function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  const key = ids.join('|')

  useEffect(() => {
    const order = key.split('|')
    const elements = order.map((id) => document.getElementById(id)).filter(Boolean)
    if (elements.length === 0) return undefined
    const inBand = new Set()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inBand.add(target.id)
          else inBand.delete(target.id)
        }
        setActive(order.filter((id) => inBand.has(id)).pop() ?? null)
      },
      { rootMargin: BAND },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [key])

  return active
}
