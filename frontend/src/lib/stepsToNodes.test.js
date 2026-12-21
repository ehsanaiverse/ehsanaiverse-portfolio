import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { stepsToNodes } from './stepsToNodes.js'

const READ = 'Read the question'
const ASKED = "Asked the language model, limited to Ehsan's knowledge base"
const PASSED = 'Evaluator checked numbers and names against the knowledge base: passed'
const UNAVAILABLE = 'Language model unavailable: using keyword fallback'
const REJECTED = 'Evaluator rejected the answer (unsupported numbers, names or project claims): using keyword fallback'
const MATCHED = 'Keyword fallback matched: availability, projects'
const NO_MATCH = 'Keyword fallback found no match'
const EXCLUDED = "Question is about work that isn't Ehsan's: fixed reply, language model not called"

const byId = (nodes) => Object.fromEntries(nodes.map((n) => [n.id, n]))
const lit = (steps) => stepsToNodes(steps).filter((n) => n.state === 'active').map((n) => n.id)

describe('stepsToNodes', () => {
  it('always returns the three nodes in a fixed order', () => {
    expect(stepsToNodes([]).map((n) => n.label)).toEqual(['Orchestrator', 'Knowledge', 'Evaluator'])
  })

  it.each([[undefined], [null], ['Read the question'], [{}], [[]]])('lights nothing for %j', (input) => {
    expect(lit(input)).toEqual([])
  })

  it('lights all three when the model answered and the evaluator passed', () => {
    const nodes = stepsToNodes([READ, ASKED, PASSED])
    expect(lit([READ, ASKED, PASSED])).toEqual(['orchestrator', 'knowledge', 'evaluator'])
    expect(byId(nodes).evaluator.detail).toMatch(/passed/i)
  })

  it('lights Orchestrator and Knowledge but not Evaluator on the keyword fallback after a model failure', () => {
    expect(lit([READ, ASKED, UNAVAILABLE, MATCHED])).toEqual(['orchestrator', 'knowledge'])
  })

  it('does not count the model as used when it was unavailable', () => {
    expect(lit([READ, ASKED, UNAVAILABLE, NO_MATCH])).toEqual(['orchestrator'])
  })

  it('shows the matched topics as the Knowledge detail on a keyword match', () => {
    const detail = byId(stepsToNodes([READ, ASKED, UNAVAILABLE, MATCHED])).knowledge.detail
    expect(detail).toContain('availability, projects')
  })

  it('lights Evaluator as rejected, and Knowledge still ran', () => {
    const nodes = stepsToNodes([READ, ASKED, REJECTED, MATCHED])
    expect(lit([READ, ASKED, REJECTED, MATCHED])).toEqual(['orchestrator', 'knowledge', 'evaluator'])
    expect(byId(nodes).evaluator.detail).toMatch(/rejected/i)
  })

  it('does not claim the knowledge base answered when the draft was rejected and nothing matched', () => {
    const steps = [READ, ASKED, REJECTED, NO_MATCH]
    const knowledge = byId(stepsToNodes(steps)).knowledge
    expect(knowledge.detail).not.toMatch(/answered from/i)
    expect(knowledge.detail).toMatch(/rejected/i)
  })

  it('lights only Orchestrator for an excluded-topic reply', () => {
    expect(lit([READ, EXCLUDED])).toEqual(['orchestrator'])
  })

  it('ignores unknown and non-string steps', () => {
    expect(lit(['Something new', 42, null, { step: READ }])).toEqual([])
  })

  it('is tolerant of case and surrounding spaces', () => {
    expect(lit(['  read the QUESTION '])).toEqual(['orchestrator'])
  })

  it('does not mutate its input', () => {
    const steps = Object.freeze([READ, ASKED, PASSED])
    expect(() => stepsToNodes(steps)).not.toThrow()
  })

  it('gives inactive nodes no detail', () => {
    for (const node of stepsToNodes([])) expect(node.detail).toBeNull()
  })

  it('only relies on step texts that still exist in agent/agent.py', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../../../agent/agent.py'), 'utf8')
    for (const text of [READ, ASKED, PASSED, UNAVAILABLE, REJECTED, EXCLUDED, 'Keyword fallback matched:', NO_MATCH]) {
      expect(source).toContain(text)
    }
  })
})
