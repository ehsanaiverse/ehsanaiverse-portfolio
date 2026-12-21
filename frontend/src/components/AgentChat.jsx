import AskForm from './AskForm.jsx'
import AnswerPanel from './AnswerPanel.jsx'
import AgentGraph from './AgentGraph.jsx'
import AgentTrace from './AgentTrace.jsx'
import AgentStatus from './AgentStatus.jsx'
import portfolio from '../data/portfolio.json'

const SUGGESTIONS = portfolio.suggestedQuestions.slice(0, 3)

// The chat card. `agent` is the shared ask state (see useAskAgent), so the hero card and
// the floating panel show one conversation. The graph and trace appear only after an answer.
export default function AgentChat({ agent, status, live = true, heading = true }) {
  const { state, question, answer, steps, error, offline, submit } = agent
  const busy = state === 'loading' || state === 'waking'

  return (
    <section
      aria-labelledby={heading ? 'agent-chat-title' : undefined}
      aria-label={heading ? undefined : 'Ask the agent'}
      className=""
    >
      {heading && (
        <h2 id="agent-chat-title" className="mb-3 font-heading text-2xl font-semibold">
          Ask my agent anything about my work
        </h2>
      )}
      <AgentStatus status={status} live={live} />
      {state === 'idle' && (
        <div className="mt-5 text-center">
          <p className="font-heading text-xl font-semibold">Hi, I answer questions about Ehsan&rsquo;s work.</p>
          <p className="mt-1.5 text-muted">Ask about his projects, RAG systems, or freelance availability.</p>
        </div>
      )}
      <div className="mt-4">
        <AskForm suggestions={SUGGESTIONS} onSubmit={submit} busy={busy} />
      </div>
      <AnswerPanel state={state} question={question} answer={answer} error={error} offline={offline} />
      {state === 'answer' && (
        <div className="mt-6 space-y-4">
          <AgentGraph steps={steps} />
          <AgentTrace steps={steps} />
        </div>
      )}
    </section>
  )
}
