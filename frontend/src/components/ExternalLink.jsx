// The announced suffix sits in an sr-only span so the visible link text, and its underline, stop at the word.
export default function ExternalLink({ href, context, className = '', children, ...rest }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
      {children}
      <span className="sr-only">{`\u00a0(${context ? `${context}, ` : ''}opens in new tab)`}</span>
    </a>
  )
}
