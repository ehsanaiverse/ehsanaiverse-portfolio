import ExternalLink from './ExternalLink.jsx'
import Section from './Section.jsx'
import { linkClass } from '../lib/linkClass.js'

export default function Contact({ email, socials }) {
  const profiles = socials.filter((s) => s.url && !s.footerOnly)
  return (
    <Section id="contact" title="Contact">
      <p className="max-w-[60ch] text-lg">The quickest way to reach me is email. I reply directly.</p>
      <p className="mt-4 break-all font-mono text-lg sm:break-normal">
        <a href={`mailto:${email}`} className={linkClass}>
          {email}
        </a>
      </p>
      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
        {profiles.map((s) => (
          <li key={s.platform}>
            <ExternalLink href={s.url} className={linkClass}>
              {s.platform}
            </ExternalLink>
          </li>
        ))}
      </ul>
    </Section>
  )
}
