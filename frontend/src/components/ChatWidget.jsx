import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { INITIAL_CHIPS, CHIP_TOPICS, buildChatAnswer, matchKeywordTopic } from '../data/chatAnswers.js'

const STATUS_TEXT = {
  waking: 'Agent is waking up',
  ready: 'Agent is online',
  error: 'Agent is offline — answers from site notes',
}

const GREETING =
  "Hello. I'm eu-ai, Ehsan Ullah's portfolio assistant. Ask me about his skills, projects, experience, education, or how to contact him. Tap a suggestion below to start."

let nextId = 1
const entry = (fields) => ({ id: nextId++, ...fields })

function RobotAvatar({ size = 'md' }) {
  const box = size === 'md' ? 'h-11 w-11' : 'h-8 w-8'
  return (
    <span className={`relative flex ${box} shrink-0 items-center justify-center rounded-full bg-[#33241a] text-accent`} aria-hidden="true">
      <Icon name="bot" size={size === 'md' ? 22 : 16} />
      {size === 'md' && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#141110] bg-accent pulse-accent" />}
    </span>
  )
}

function Segments({ segments }) {
  return segments.map((s, i) =>
    s.href ? (
      <a key={i} href={s.href} {...(s.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
        className="break-all text-accent underline decoration-accent/70 underline-offset-2 transition hover:brightness-125">
        {s.t}
      </a>
    ) : (
      <span key={i}>{s.t}</span>
    ),
  )
}

function AnswerBlocks({ blocks }) {
  return (
    <div className="space-y-3">
      {blocks.map((block, i) => {
        if (block.type === 'bullets') {
          return (
            <ul key={i} className="space-y-1.5">
              {block.items.map((item, j) => (
                <li key={j} className="flex gap-2">
                  <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span><Segments segments={item} /></span>
                </li>
              ))}
            </ul>
          )
        }
        if (block.type === 'numbered') {
          return (
            <ol key={i} className="space-y-3">
              {block.items.map((item, j) => {
                const segments = Array.isArray(item) ? item : item.segments
                const tags = Array.isArray(item) ? [] : (item.tags ?? [])
                return (
                  <li key={j} className="flex gap-2">
                    <span className="shrink-0 font-medium text-accent">{j + 1}.</span>
                    <span>
                      <Segments segments={segments} />
                      {tags.length > 0 && (
                        <span className="mt-1.5 flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span key={tag} className="rounded border border-accent/40 px-1.5 py-0.5 font-mono text-[0.65rem] leading-none text-accent">{tag}</span>
                          ))}
                        </span>
                      )}
                    </span>
                  </li>
                )
              })}
            </ol>
          )
        }
        if (block.type === 'lines') {
          return (
            <div key={i} className="space-y-1.5">
              {block.items.map((item) => (
                <p key={item.label}><span className="font-medium text-fg">{item.label}:</span> {item.text}</p>
              ))}
            </div>
          )
        }
        return <p key={i}><Segments segments={block.segments} /></p>
      })}
    </div>
  )
}

function ChipRow({ chips, onPick, disabled }) {
  return (
    <div className="flex items-start gap-2.5">
      <RobotAvatar size="sm" />
      <div className="flex flex-wrap gap-2 pt-0.5">
        {chips.map((chip, i) => (
          <button key={chip} type="button" disabled={disabled} onClick={() => onPick(chip)}
            style={{ animationDelay: `${i * 70}ms` }}
            className="chip-in rounded-md border border-accent/55 px-3 py-1.5 text-[0.83rem] font-medium text-accent transition hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50">
            {chip}
          </button>
        ))}
      </div>
    </div>
  )
}

// Reference-style chat assistant: chip taps and keyword questions answer
// instantly from portfolio.json; other free text goes to the /api/ask
// agent through useAskAgent (with its offline fallback).
export default function ChatWidget({ agent, status, data, openSignal = 0 }) {
  const [open, setOpen] = useState(false)
  const [footerInView, setFooterInView] = useState(false)
  const [showTip, setShowTip] = useState(false)
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const [copied, setCopied] = useState(false)
  const [entries, setEntries] = useState(() => [
    entry({ kind: 'greeting' }),
    entry({ kind: 'chips', chips: INITIAL_CHIPS }),
  ])
  const inputRef = useRef(null)
  const scrollRef = useRef(null)
  const timerRef = useRef(null)
  const pendingAgentRef = useRef(null)
  const agentBusy = agent.state === 'loading' || agent.state === 'waking'
  const busy = typing || agentBusy

  useEffect(() => {
    const id = setTimeout(() => setShowTip(true), 3500)
    return () => clearTimeout(id)
  }, [])
  // Hide the launcher + tooltip while the footer is on screen so they
  // never overlap the footer bottom bar / back-to-top. The open panel
  // is unaffected; closing it in the footer keeps the launcher hidden
  // until the visitor scrolls back up.
  useEffect(() => {
    const footer = document.querySelector('[data-testid="site-footer"]')
    if (!footer || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => setFooterInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0 },
    )
    io.observe(footer)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])
  const [lastSignal, setLastSignal] = useState(0)
  if (openSignal !== lastSignal) { setLastSignal(openSignal); if (openSignal > 0) setOpen(true) }
  useEffect(() => () => clearTimeout(timerRef.current), [])
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, typing, open])

  // Append the agent's answer once a free-text question resolves.
  useEffect(() => {
    if (!pendingAgentRef.current) return
    if (agent.state !== 'answer' && agent.state !== 'error') return
    if (agent.question !== pendingAgentRef.current) return
    pendingAgentRef.current = null
    const blocks = []
    if (agent.offline) {
      blocks.push({ type: 'p', segments: [{ t: "I couldn't reach the live agent, so here is an answer from the site notes. The suggestion chips and email below always work." }] })
    }
    for (const para of String(agent.answer ?? '').split(/\n{2,}/).filter(Boolean)) {
      blocks.push({ type: 'p', segments: [{ t: para }] })
    }
    setEntries((prev) => [...prev, entry({ kind: 'answer', blocks })])
  }, [agent.state, agent.question, agent.answer, agent.offline])

  const answerLocally = (topic, { withFollowUps = true } = {}) => {
    const answer = buildChatAnswer(topic, data)
    if (!answer) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    setTyping(true)
    timerRef.current = setTimeout(() => {
      setTyping(false)
      setEntries((prev) => [
        ...prev,
        entry({ kind: 'answer', blocks: answer.blocks, actions: answer.actions ?? [] }),
        ...(withFollowUps && answer.followUps.length ? [entry({ kind: 'chips', chips: answer.followUps })] : []),
      ])
    }, reduced ? 0 : 900)
  }

  const ask = (rawText, { fromChip = false } = {}) => {
    const text = rawText.trim()
    if (!text || busy) return
    setEntries((prev) => [...prev, entry({ kind: 'user', text })])
    const topic = fromChip ? CHIP_TOPICS[text] : matchKeywordTopic(text)
    if (topic) {
      // Free-text keyword/command answers get no follow-up chips (reference),
      // except $ help which points at the main topics.
      answerLocally(topic, { withFollowUps: fromChip || topic === 'help' })
      return
    }
    pendingAgentRef.current = text
    agent.submit(text)
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard unavailable: mailto button still works */ }
  }

  const viewProjects = () => {
    setOpen(false)
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
  }

  const renderActions = (actions) => {
    if (!actions?.length) return null
    const btn = 'rounded-md border border-accent/55 px-3 py-1.5 text-[0.8rem] font-medium text-accent transition hover:bg-accent/10 focus-visible:outline-accent'
    return (
      <div className="ml-10 mt-2 flex flex-wrap gap-2">
        {actions.includes('email') && (
          <a href={`mailto:${data.contact.email}`} className={btn}>Email Ehsan</a>
        )}
        {actions.includes('copy') && (
          <button type="button" onClick={copyEmail} aria-label="Copy email address" className={btn}>
            {copied ? 'Copied ✓' : 'Copy email'}
          </button>
        )}
        {actions.includes('resume') && (
          <a href="https://raw.githubusercontent.com/ehsanaiverse/ehsanaiverse/main/Ehsan_Ullah_Resume.pdf"
            target="_blank" rel="noopener noreferrer" className={btn}>Download Resume</a>
        )}
        {actions.includes('projects') && (
          <button type="button" onClick={viewProjects} className={btn}>View Projects</button>
        )}
      </div>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    if (!draft.trim() || busy) return
    ask(draft)
    setDraft('')
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      <div role="dialog" aria-label="Ask Ehsan's portfolio assistant" aria-hidden={!open}
        className={`${open ? 'chat-pop flex' : 'hidden'} h-[min(35.625rem,calc(100dvh-2.5rem))] w-[min(calc(100vw-2rem),24.0625rem)] flex-col overflow-hidden rounded-2xl border border-[#3a332c] bg-[#141110] shadow-2xl`}>
        <div className="flex items-center gap-3 border-b border-[#2c2721] px-4 py-3.5">
          <RobotAvatar />
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[0.95rem] font-semibold leading-tight text-fg">
              <span className="text-accent">eu</span>@portfolio:~$
            </span>
            <span className="mt-0.5 block font-mono text-xs leading-tight text-muted">
              <span className="text-accent">assistant ready</span> — ask anything
              <span className="blink ml-1.5 inline-block h-3 w-1.5 translate-y-0.5 bg-accent" aria-hidden="true" />
            </span>
            <span role="status" className="sr-only">{STATUS_TEXT[status]}</span>
          </span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close chat"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-muted transition hover:bg-white/5 hover:text-fg">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
          {entries.map((item) => {
            if (item.kind === 'greeting') {
              return (
                <div key={item.id} className="msg-in relative ml-10 max-w-[92%] rounded-2xl bg-[#2b2521] py-3.5 pl-6 pr-4">
                  <span className="absolute bottom-4 left-3.5 top-4 w-0.5 bg-accent" aria-hidden="true" />
                  <p className="mb-1.5 font-mono text-xs text-muted">
                    <span className="text-accent">$</span> eu-ai --ready
                    <span className="blink ml-1.5 inline-block h-3 w-1.5 translate-y-0.5 bg-accent" aria-hidden="true" />
                  </p>
                  <p className="text-sm italic leading-relaxed text-[#e8e2d6]">{GREETING}</p>
                </div>
              )
            }
            if (item.kind === 'chips') {
              return <ChipRow key={item.id} chips={item.chips} disabled={busy} onPick={(chip) => ask(chip, { fromChip: true })} />
            }
            if (item.kind === 'user') {
              return (
                <div key={item.id} className="msg-in ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#f3ede2] px-4 py-2.5 text-sm font-medium leading-relaxed text-[#26221d]">
                  {item.text}
                </div>
              )
            }
            return (
              <div key={item.id}>
                <div aria-live="polite"
                  className="msg-in ml-10 max-w-[92%] rounded-2xl bg-[#241f1b] px-4 py-3.5 text-sm leading-relaxed text-[#e3ddd2]">
                  <AnswerBlocks blocks={item.blocks} />
                </div>
                {renderActions(item.actions)}
              </div>
            )
          })}
          {(typing || agentBusy) && (
            <div className="flex items-center gap-2.5" role="status" aria-label="Assistant is typing">
              <RobotAvatar size="sm" />
              <span className="flex items-center gap-1.5 rounded-full bg-[#241f1b] px-3.5 py-2.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-accent" style={{ animationDelay: `${i * 0.18}s` }} aria-hidden="true" />
                ))}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 border-t border-[#2c2721] px-3.5 py-3">
          <label htmlFor="chat-question" className="sr-only">Your question</label>
          <input id="chat-question" ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about Ehsan..." autoComplete="off"
            className="min-h-11 min-w-0 flex-1 rounded-md border border-[#3a332c] bg-[#1b1714] px-3.5 text-sm text-fg placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          <button type="submit" disabled={busy || !draft.trim()} aria-label="Send question"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md transition ${draft.trim() && !busy ? 'bg-[#f3ede2] text-[#26221d] hover:brightness-105' : 'cursor-not-allowed bg-[#3a3531] text-muted/60'}`}>
            <Icon name="send" size={17} />
          </button>
        </form>
        <p className="px-4 pb-3 text-center font-mono text-[0.65rem] text-muted/80">
          built with react + fastapi — ask me about Ehsan Ullah
        </p>
      </div>

      {!open && showTip && (
        <div aria-hidden={footerInView}
          className={`${footerInView ? 'pointer-events-none translate-y-4 opacity-0' : 'chat-pop'} chat-tip max-w-[16rem] rounded-lg border border-accent/45 bg-card px-5 py-3.5 text-center font-mono text-[0.82rem] leading-relaxed text-fg shadow-xl transition-all duration-300`}>
          <span className="text-accent">$</span> hi! I&apos;m <span className="text-accent">eu-ai</span> — ask me anything about Ehsan
          <span className="blink ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-accent" aria-hidden="true" />
        </div>
      )}
      {!open && (
        <button type="button" onClick={() => setOpen(true)}
          aria-label="Open chat assistant" aria-expanded={open}
          aria-hidden={footerInView} tabIndex={footerInView ? -1 : undefined}
          data-testid="chat-launcher"
          className={`${footerInView ? 'pointer-events-none translate-y-4 opacity-0' : 'fab-in'} relative flex min-h-14 items-center gap-2.5 rounded-full bg-accent px-6 font-mono font-semibold text-accent-fg shadow-2xl transition-all duration-300 hover:brightness-110`}>
          <Icon name="chat" size={20} />
          Ask Me Anything
          <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white font-mono text-xs font-bold text-[#232428] shadow">1</span>
        </button>
      )}
    </div>
  )
}
