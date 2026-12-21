export default function Section({ id, title, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-5xl px-5 py-10 sm:py-12">
      <h2 id={`${id}-title`} className="mb-6 font-heading text-3xl font-semibold sm:text-4xl">
        {title}
      </h2>
      {children}
    </section>
  )
}
