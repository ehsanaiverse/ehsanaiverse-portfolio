import BulletList from './BulletList.jsx'
import Section from './Section.jsx'

function Group({ title, items }) {
  return (
    <div>
      <h3 className="font-heading text-xl font-semibold">{title}</h3>
      <BulletList items={items} />
    </div>
  )
}

export default function About({ profile }) {
  return (
    <Section id="about" title="About">
      <div className="max-w-[65ch] space-y-2 text-lg">
        <p>{profile.about}</p>
        <p className="text-muted">{profile.education}</p>
      </div>
      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <Group title="What I build" items={profile.services} />
        <Group title="How I work" items={profile.approach} />
      </div>
    </Section>
  )
}
