import ExternalLink from './ExternalLink.jsx'

const BUTTON = 'inline-flex min-h-11 items-center rounded-md border px-4 font-medium'
const PRIMARY = `${BUTTON} border-accent bg-accent text-accent-fg hover:brightness-95`
const SECONDARY = `${BUTTON} border-edge hover:bg-page`

// Links render as buttons: the live site is the filled one.
export default function ProjectLinks({ project, className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {project.links.map((link) => (
        <li key={link.href}>
          <ExternalLink href={link.href} context={project.name} className={link.label === 'Live' ? PRIMARY : SECONDARY}>
            {link.label}
          </ExternalLink>
        </li>
      ))}
    </ul>
  )
}
