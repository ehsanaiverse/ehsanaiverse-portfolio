import { useEffect, useRef, useState } from 'react'
import { warmUp } from '../lib/api.js'

// 'waking' until the health check answers, then 'ready' or 'error'.
export function useAgentStatus(warm = warmUp) {
  const [status, setStatus] = useState('waking')
  const warmRef = useRef(warm)

  useEffect(() => {
    let active = true
    warmRef
      .current()
      .catch(() => false)
      .then((ok) => {
        if (active) setStatus(ok ? 'ready' : 'error')
      })
    return () => {
      active = false
    }
  }, [])

  return status
}
