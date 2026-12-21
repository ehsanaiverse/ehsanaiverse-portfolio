import { useCallback, useState } from 'react'
import Preloader from './components/Preloader.jsx'
import { ScrollProgress, Navbar, SocialRail, Footer } from './components/Chrome.jsx'
import Hero from './components/Hero.jsx'
import { Expertise, About, Skills, Achievements } from './components/Sections.jsx'
import ProjectsCarousel from './components/ProjectsCarousel.jsx'
import Experience from './components/Experience.jsx'
import Contact from './components/Contact.jsx'
import ChatWidget from './components/ChatWidget.jsx'
import { useAgentStatus } from './hooks/useAgentStatus.js'
import { useActiveSection } from './hooks/useActiveSection.js'
import { useAskAgent } from './hooks/useAskAgent.js'
import portfolio from './data/portfolio.json'

const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
]
const NAV_IDS = NAV.map((link) => link.id)

export default function App() {
  const [booted, setBooted] = useState(false)
  const finishBoot = useCallback(() => setBooted(true), [])
  const status = useAgentStatus()
  const active = useActiveSection(NAV_IDS)
  const agent = useAskAgent({ status })
  const { profile, contact, socials } = portfolio

  return (
    <div className="flex min-h-screen flex-col bg-page text-fg">
      {!booted && <Preloader onDone={finishBoot} />}
      <ScrollProgress />
      <a href="#main"
        className="absolute left-4 top-4 z-[65] -translate-y-24 rounded-md bg-accent px-4 py-2 font-medium text-accent-fg focus:translate-y-0">
        Skip to main content
      </a>
      <Navbar links={NAV} active={active} />
      <SocialRail socials={socials} email={contact.email} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero profile={profile} stats={portfolio.stats} booted={booted} />
        <Expertise items={portfolio.expertise} />
        <About profile={profile} roadmap={portfolio.roadmap} />
        <Skills groups={portfolio.skillGroups} />
        <ProjectsCarousel projects={portfolio.projects} />
        <Experience items={portfolio.experience} />
        <Achievements items={portfolio.achievements} />
        <Contact profile={profile} email={contact.email} />
      </main>
      <Footer profile={profile} socials={socials} email={contact.email} links={NAV.filter((l) => l.id !== 'achievements')} />
      <ChatWidget agent={agent} status={status} suggestions={portfolio.suggestedQuestions} />
    </div>
  )
}
