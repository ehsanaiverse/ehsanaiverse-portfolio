import { useState } from 'react'
import Icon from './Icon.jsx'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'

const inputCls = 'w-full rounded-md border border-line bg-page/80 px-4 py-3 text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none'
const labelCls = 'mb-2 block text-sm font-semibold text-fg'

export const PROJECT_TYPES = ['AI Agent', 'RAG Assistant', 'AI Automation', 'FastAPI Backend', 'Other']
export const TIMELINES = ['ASAP', '2-4 weeks', '1-2 months', 'Flexible']
export const BUDGETS = ['Prefer to discuss', 'Under $500', '$500-$1,500', '$1,500+']

// No form backend exists, so submit opens a prefilled email compose.
// The brief builder selections ride along as a structured $ project_brief
// block. Nothing is "sent" until the visitor sends it from their mail app.
export function buildMailtoHref(email, form) {
  const subject = form.subject || (form.projectType ? `Project brief: ${form.projectType}` : 'Portfolio enquiry')
  const brief = [
    form.projectType && `- type: ${form.projectType}`,
    form.timeline && `- timeline: ${form.timeline}`,
    form.budget && `- budget: ${form.budget}`,
  ].filter(Boolean)
  const body = [
    form.message,
    ...(brief.length ? ['', '$ project_brief', ...brief] : []),
    '',
    `— ${form.name} (${form.email})`,
  ].join('\n')
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function Contact({ profile, email }) {
  const [form, setForm] = useState({
    name: '', email: '', subject: '', message: '',
    projectType: '', timeline: '', budget: '',
  })
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const pickType = (type) => setForm({ ...form, projectType: form.projectType === type ? '' : type })

  const onSubmit = (e) => {
    e.preventDefault()
    window.location.href = buildMailtoHref(email, form)
  }

  const tiles = [
    { icon: 'pin', label: 'Location', value: profile.location },
    { icon: 'cap', label: 'Education', value: 'BS AI, University of Haripur' },
    { icon: 'mail', label: 'Email', value: email, href: `mailto:${email}` },
  ]

  return (
    <section id="contact" className="py-24 sm:py-28">
      <div className="shell">
        <Reveal>
          <div className="grid gap-12 rounded-md border border-line bg-card p-7 sm:p-12 lg:grid-cols-2">
            <div>
              <SectionHeader index="07" label="Contact" title="Let's Work Together" align="left" />
              <p className="mt-6 leading-relaxed text-muted">
                Open to freelance projects and remote roles in AI engineering —
                agents, RAG assistants and the backends behind them.
              </p>
              <div className="mt-10 space-y-7">
                {tiles.map((tile) => (
                  <div key={tile.label} className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-line bg-raised/50 text-accent">
                      <Icon name={tile.icon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-fg">{tile.label}</span>
                      {tile.href ? (
                        <a href={tile.href} className="block truncate text-muted transition hover:text-accent">{tile.value}</a>
                      ) : (
                        <span className="block text-muted">{tile.value}</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <form onSubmit={onSubmit} aria-label="Send a message">
              <h3 className="font-heading text-2xl font-bold text-fg">Send a Message</h3>
              <div className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={labelCls}>Name</label>
                    <input id="contact-name" required value={form.name} onChange={set('name')} placeholder="Your name" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelCls}>Email</label>
                    <input id="contact-email" type="email" required value={form.email} onChange={set('email')} placeholder="your.email@example.com" className={inputCls} />
                  </div>
                </div>
                <fieldset>
                  <legend className={labelCls}>Project type <span className="font-normal text-muted">(optional)</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((type) => {
                      const selected = form.projectType === type
                      return (
                        <button key={type} type="button" aria-pressed={selected} onClick={() => pickType(type)}
                          className={`min-h-10 rounded-md border px-3.5 font-mono text-sm transition focus:outline-none focus-visible:border-accent ${selected
                            ? 'border-accent bg-accent font-semibold text-accent-fg'
                            : 'border-line bg-page/80 text-muted hover:border-accent hover:text-accent'}`}>
                          {type}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-timeline" className={labelCls}>Timeline <span className="font-normal text-muted">(optional)</span></label>
                    <select id="contact-timeline" value={form.timeline} onChange={set('timeline')} className={inputCls}>
                      <option value="">Select timeline</option>
                      {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-budget" className={labelCls}>Budget <span className="font-normal text-muted">(optional)</span></label>
                    <select id="contact-budget" value={form.budget} onChange={set('budget')} className={inputCls}>
                      <option value="">Select budget</option>
                      {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-subject" className={labelCls}>Subject</label>
                  <input id="contact-subject" value={form.subject} onChange={set('subject')} placeholder="Project inquiry, collaboration, etc." className={inputCls} />
                </div>
                <div>
                  <label htmlFor="contact-message" className={labelCls}>Message</label>
                  <textarea id="contact-message" required rows={5} value={form.message} onChange={set('message')}
                    placeholder="Tell me about your project or opportunity..." className={`${inputCls} resize-y`} />
                </div>
                <button type="submit"
                  className="flex min-h-12 w-full items-center justify-center rounded-md bg-[#e8e6e1] px-7 font-semibold text-[#232428] transition hover:brightness-105">
                  Send Message
                </button>
                <p className="text-xs text-muted">Opens your email app with the message prefilled — nothing sends until you press send there.</p>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
