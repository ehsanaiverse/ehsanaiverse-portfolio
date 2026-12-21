import ExternalLink from './ExternalLink.jsx'
import SocialIcon from './SocialIcon.jsx'

// Copyright and small icon links only. The email and full links live in Contact.
export default function Footer({ name, socials }) {
  const linked = socials.filter((s) => s.url)
  return (
    <footer className="border-t border-line">
      <div className="shell flex items-center justify-between gap-4 py-6 text-sm text-muted">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
        {linked.length > 0 && (
          <nav aria-label="Social links">
            <ul className="flex items-center gap-1">
              {linked.map((s) => (
                <li key={s.platform}>
                  <ExternalLink href={s.url} className="grid h-9 w-9 place-items-center rounded-md hover:text-fg">
                    <SocialIcon platform={s.platform} size={s.footerOnly ? 15 : 18} />
                    <span className="sr-only">{s.platform}</span>
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </footer>
  )
}
