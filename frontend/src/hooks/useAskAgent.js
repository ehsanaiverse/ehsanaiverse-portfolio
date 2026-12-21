import { useCallback, useEffect, useRef, useState } from 'react'
import { askAgent, AgentRateLimitError } from '../lib/api.js'
import { fallbackAnswer } from '../data/fallbackAnswers.js'
import portfolio from '../data/portfolio.json'

const RATE_LIMITED = 'Too many questions. Try again in a minute.'
const IDLE = { state: 'idle', question: null, answer: null, steps: null, error: null, offline: false }

function failure(question, error) {
  return {
    state: 'error',
    question,
    answer: fallbackAnswer(question, portfolio),
    steps: [],
    error: error instanceof AgentRateLimitError ? RATE_LIMITED : 'The agent did not answer.',
    offline: true,
  }
}

// Ask flow: idle -> (waking ->) loading -> answer | error.
// While the agent is still waking, the question is queued and sent once the
// health check finishes, so the 20 s ask timeout never covers a cold start.
export function useAskAgent({ status, ask = askAgent }) {
  const [view, setView] = useState(IDLE)
  const sentFor = useRef(null)
  // A queued question counts as loading as soon as the agent stops waking.
  const state = view.state === 'waking' && status !== 'waking' ? 'loading' : view.state
  const busy = state === 'loading' || state === 'waking'

  const send = useCallback(
    (question) => {
      ask(question).then(
        ({ answer, steps }) => setView({ ...IDLE, state: 'answer', question, answer, steps }),
        (error) => setView(failure(question, error)),
      )
    },
    [ask],
  )

  useEffect(() => {
    if (view.state === 'waking' && status !== 'waking' && sentFor.current !== view) {
      sentFor.current = view
      send(view.question)
    }
  }, [view, status, send])

  const submit = useCallback(
    (raw) => {
      const question = typeof raw === 'string' ? raw.trim() : ''
      if (!question || busy) return
      if (status === 'waking') {
        setView({ ...IDLE, state: 'waking', question })
      } else {
        setView({ ...IDLE, state: 'loading', question })
        send(question)
      }
    },
    [busy, status, send],
  )

  return { ...view, state, submit }
}
