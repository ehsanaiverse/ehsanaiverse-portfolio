export default function BulletList({ items, label }) {
  if (!items?.length) return null
  return (
    <ul aria-label={label} className="mt-3 list-disc space-y-1 pl-5 text-muted marker:text-fg">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}
