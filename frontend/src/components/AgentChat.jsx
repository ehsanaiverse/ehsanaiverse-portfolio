import AskForm from './AskForm.jsx'
import AnswerPanel from './AnswerPanel.jsx'
import AgentGraph from './AgentGraph.jsx'
import AgentTrace from './AgentTrace.jsx'
import { useAskAgent } from '../hooks/useAskAgent.js'
import portfolio from '../data/portfolio.json'

const SUGGESTIONS = portfolio.suggestedQuestions.slice(0, 3)

export default function AgentChat({ status }) {
  const { state, question, answer, steps, error, offline, submit } = useAskAgent({ status })
  const busy = state === 'loading' || state === 'waking'

  return (
    <section aria-labelledby="agent-chat-title" className="mt-10">
      <h2 id="agent-chat-title" className="sr-only">
        Ask the agent
      </h2>
      <AskForm suggestions={SUGGESTIONS} onSubmit={submit} busy={busy} />
      <AnswerPanel state={state} question={question} answer={answer} error={error} offline={offline} />
      <div className="mt-8 space-y-4">
        <AgentGraph steps={steps} pending={busy} />
        <AgentTrace steps={steps} />
      </div>
    </section>
  )
}
