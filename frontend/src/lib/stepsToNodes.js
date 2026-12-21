// Maps the real `steps` strings returned by POST /api/ask onto the graph nodes.
// A node is active only when a step proves it ran. Unknown steps light nothing.
// The texts below must match agent/agent.py; stepsToNodes.test.js checks that.

const READ = /^read the question$/i
const ASKED = /^asked the language model, limited to/i
const MODEL_FAILED = /^language model unavailable/i
const KEYWORD = /^keyword fallback matched:\s*(.*)$/i
const PASSED = /^evaluator checked/i
const REJECTED = /^evaluator rejected/i

const NODES = [
  { id: 'orchestrator', label: 'Orchestrator' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'evaluator', label: 'Evaluator' },
]

function details(lines) {
  const has = (pattern) => lines.some((line) => pattern.test(line))
  const topics = lines.map((line) => KEYWORD.exec(line)).find(Boolean)?.[1]

  let knowledge = null
  if (topics !== undefined) knowledge = `Keyword match: ${topics}`
  else if (has(ASKED) && !has(MODEL_FAILED)) {
    knowledge = has(REJECTED) ? 'Draft rejected, nothing matched' : 'Answered from the knowledge base'
  }

  let evaluator = null
  if (has(PASSED)) evaluator = 'Passed'
  else if (has(REJECTED)) evaluator = 'Rejected'

  return { orchestrator: has(READ) ? 'Read the question' : null, knowledge, evaluator }
}

export function stepsToNodes(steps) {
  const lines = Array.isArray(steps) ? steps.filter((s) => typeof s === 'string').map((s) => s.trim()) : []
  const found = details(lines)
  return NODES.map((node) => ({ ...node, state: found[node.id] ? 'active' : 'inactive', detail: found[node.id] }))
}
