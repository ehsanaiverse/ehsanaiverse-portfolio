import { useState } from 'react'
import Icon from './Icon.jsx'
import Reveal from './Reveal.jsx'
import SectionHeader from './SectionHeader.jsx'

const inputCls = 'w-full rounded-md border border-line bg-page/80 px-4 py-3 text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none'
const labelCls = 'mb-2 block text-sm font-semibold text-fg'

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
          <div className="grid gap-12 rounded-md border border-line bg-card p-7 sm:p-12 lg:grid-cols-2">
            <div>
              <SectionHeader index="07" label="Contact" title="Let's Work Together" align="left" />
              <p className="mt-6 leading-relaxed text-muted">
                Open to freelance projects, remote roles and internships in AI engineering —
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
