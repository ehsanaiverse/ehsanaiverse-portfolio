const BUTTON = 'inline-flex min-h-11 items-center rounded-md border px-5 font-medium'

export default function Hero({ profile, email, children }) {
  return (
    <section id="hero" aria-labelledby="hero-title" className="mx-auto max-w-5xl px-5 py-10 sm:py-12 lg:py-14">
      <div className="flex flex-col gap-10 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12">
        <div>
          <div aria-hidden="true" className="mb-6 h-1 w-12 bg-accent" />
          <h1
            id="hero-title"
            className="max-w-[16ch] text-balance font-heading text-5xl font-semibold leading-[1.05] tracking-[-0.01em] sm:text-6xl"
          >
            {profile.headline}
          </h1>
          <p className="mt-6 max-w-[60ch] text-lg text-muted">{profile.sub}</p>
          <p className="mt-2 max-w-[60ch] text-lg text-muted">{profile.availability}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className={`${BUTTON} border-accent bg-accent text-accent-fg hover:brightness-95`}>
              View work
            </a>
            <a href={`mailto:${email}`} className={`${BUTTON} border-edge hover:bg-surface`}>
              Email me
            </a>
          </div>
        </div>
        <div>{children}</div>
      </div>
    </section>
  )
}
