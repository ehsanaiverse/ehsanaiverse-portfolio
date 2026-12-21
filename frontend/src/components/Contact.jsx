import Reveal from './Reveal.jsx'
import Section from './Section.jsx'

// Email lives here only. Social profiles live in the hero icon row and footer.
export default function Contact({ email }) {
  return (
    <Section id="contact" title="Contact" eyebrow="05 — Start a project">
      <Reveal className="rounded-3xl border border-edge bg-surface p-7 sm:p-10">
        <p className="max-w-[60ch] text-xl">The quickest way to reach me is email. I reply directly.</p>
        <p className="mt-5 break-all font-mono text-lg sm:text-2xl">
          <a href={`mailto:${email}`} className="link-slide font-medium">{email}</a>
        </p>
        <a href={`mailto:${email}`} className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-medium text-accent-fg transition hover:-translate-y-0.5">Email me</a>
      </Reveal>
    </Section>
  )
}
