const linkClass = 'text-link underline decoration-accent decoration-2 underline-offset-4 hover:decoration-4'

// Only socials with a confirmed url are shown. portfolio.json holds handles
// for the agent; a link needs a real profile url.
export default function Footer({ name, email, socials }) {
  const linked = socials.filter((s) => s.url)
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-muted">
          <p>
            © {new Date().getFullYear()} {name}
          </p>
          <p>
            <a href={`mailto:${email}`} className={linkClass}>
              {email}
            </a>
          </p>
        </div>
        {linked.length > 0 && (
          <nav aria-label="Social links">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {linked.map((s) => (
                <li key={s.platform}>
                  <a href={s.url} className={linkClass}>
                    {s.platform}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </footer>
  )
}
