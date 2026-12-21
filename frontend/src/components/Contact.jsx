import { useState } from 'react'
import Icon from './Icon.jsx'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'

const inputCls = 'w-full rounded-xl border border-line bg-page/70 px-4 py-3 text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none'

export default function Contact({ profile, email }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  // No form backend exists, so submit opens a prefilled email compose.
  // Nothing is "sent" until the visitor sends it from their mail app.
  const onSubmit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(form.subject || 'Portfolio enquiry')
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`)
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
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
          <div className="grid gap-12 rounded-3xl border border-line bg-surface p-7 sm:p-12 lg:grid-cols-2">
            <div>
              <SectionHeader index="07" label="Contact" title="Let's Work Together" align="left" />
              <p className="mt-6 leading-relaxed text-muted">
                Open to freelance projects, remote roles and internships in AI engineering —
                agents, RAG assistants and the backends behind them.
              </p>
              <div className="mt-8 space-y-4">
                {tiles.map((tile) => (
                  <div key={tile.label} className="flex items-center gap-4 rounded-2xl border border-line bg-raised/60 px-5 py-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-accent">
                      <Icon name={tile.icon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted">{tile.label}</span>
                      {tile.href ? (
                        <a href={tile.href} className="block truncate font-medium text-fg transition hover:text-accent">{tile.value}</a>
                      ) : (
                        <span className="block font-medium text-fg">{tile.value}</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <form onSubmit={onSubmit} aria-label="Send a message">
              <h3 className="font-heading text-2xl font-bold text-fg">
                <span className="text-accent">$</span> Send a Message
              </h3>
              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-muted">Name</label>
                  <input id="contact-name" required value={form.name} onChange={set('name')} placeholder="Your name" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-muted">Email</label>
                  <input id="contact-email" type="email" required value={form.email} onChange={set('email')} placeholder="you@example.com" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-muted">Subject</label>
                  <input id="contact-subject" value={form.subject} onChange={set('subject')} placeholder="Project, role, or question" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-muted">Message</label>
                  <textarea id="contact-message" required rows={5} value={form.message} onChange={set('message')}
                    placeholder="Tell me what you are building..." className={`${inputCls} resize-y`} />
                </div>
                <button type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-accent px-7 font-mono font-semibold text-accent-fg transition hover:brightness-110 sm:w-auto">
                  Send Message <Icon name="send" size={17} />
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
