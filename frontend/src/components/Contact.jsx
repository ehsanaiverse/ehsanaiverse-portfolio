import ExternalLink from './ExternalLink.jsx'
import Reveal from './Reveal.jsx'
import Section from './Section.jsx'
import SocialIcon from './SocialIcon.jsx'

export default function Contact({ email, socials }) {
  const profiles = socials.filter((s) => s.url && !s.footerOnly)
  return (
    <Section id="contact" title="Contact" eyebrow="05 — Start a project">
      <Reveal className="rounded-3xl border border-edge bg-surface p-7 sm:p-10">
        <p className="max-w-[60ch] text-xl">The quickest way to reach me is email. I reply directly.</p>
        <p className="mt-5 break-all font-mono text-lg sm:text-2xl">
          <a href={`mailto:${email}`} className="link-slide font-medium">{email}</a>
        </p>
        <ul className="mt-9 flex flex-wrap gap-3">
          {profiles.map((s) => (
            <li key={s.platform}>
              <ExternalLink href={s.url} className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-edge px-5 font-medium transition hover:-translate-y-0.5 hover:bg-page">
                <SocialIcon platform={s.platform} size={18} />
                {s.platform}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}
