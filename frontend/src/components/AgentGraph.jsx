import { stepsToNodes } from '../lib/stepsToNodes.js'

// Connectors are decorative: they are never highlighted, because the agent
// reports which parts ran, not which paths were taken.
const NODE_BASE =
  'relative rounded-md border-2 px-4 py-3 after:absolute after:bg-edge ' +
  'after:left-6 after:top-full after:h-2 after:w-px last:after:hidden ' +
  'sm:after:left-full sm:after:top-1/2 sm:after:h-px sm:after:w-2'
const ACTIVE = 'border-solid border-fg bg-accent text-accent-fg'
const INACTIVE = 'border-dashed border-edge bg-surface text-muted'

export default function AgentGraph({ steps, pending = false }) {
  const ran = Array.isArray(steps)
  return (
    <div>
      <ul aria-label="Agent graph: which parts ran" className="grid gap-2 sm:grid-cols-3">
        {stepsToNodes(steps).map((node) => {
          const active = node.state === 'active'
          return (
            <li key={node.id} data-state={node.state} className={`${NODE_BASE} ${active ? ACTIVE : INACTIVE}`}>
              <span className="flex items-center gap-2 font-heading font-semibold">
                <span data-glyph aria-hidden="true" className="w-4 text-center">
                  {active ? '✓' : '–'}
                </span>
                {node.label}
              </span>
              <span className="mt-1 block text-sm">{node.detail ?? (ran ? 'Did not run' : 'Waiting')}</span>
            </li>
          )
        })}
      </ul>
      {!ran && (
        <p className="mt-3 text-sm text-muted">
          {pending ? 'Waiting for the agent to reply.' : 'Ask a question to see which parts ran.'}
        </p>
      )}
    </div>
  )
}
