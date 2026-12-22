import { useCallback, useEffect, useState } from 'react'
import Preloader from './components/Preloader.jsx'
import { ScrollProgress, Navbar, SocialRail, Footer } from './components/Chrome.jsx'
import Hero from './components/Hero.jsx'
import { Expertise, About, Skills, Achievements } from './components/Sections.jsx'
import ProjectsCarousel from './components/ProjectsCarousel.jsx'
import Experience from './components/Experience.jsx'
import Contact from './components/Contact.jsx'
import ChatWidget from './components/ChatWidget.jsx'
import CommandPalette from './components/CommandPalette.jsx'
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
  const [selectedSkill, setSelectedSkill] = useState(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [chatSignal, setChatSignal] = useState(0)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const pickSkill = useCallback((skill) => {
    setSelectedSkill((prev) => (prev === skill ? null : skill))
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
  }, [])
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
      <Navbar links={NAV} active={active} onOpenPalette={() => setPaletteOpen(true)} />
      <SocialRail socials={socials} email={contact.email} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero profile={profile} stats={portfolio.stats} booted={booted} />
        <Expertise items={portfolio.expertise} />
        <About profile={profile} roadmap={portfolio.roadmap} />
        <Skills groups={portfolio.skillGroups} projects={portfolio.projects} selectedSkill={selectedSkill} onSkillSelect={pickSkill} />
        <ProjectsCarousel projects={portfolio.projects} highlightSkill={selectedSkill} onClearHighlight={() => setSelectedSkill(null)} />
        <Experience items={portfolio.experience} />
        <Achievements items={portfolio.achievements} />
        <Contact profile={profile} email={contact.email} />
      </main>
      <Footer profile={profile} socials={socials} email={contact.email} links={NAV.filter((l) => !['home', 'achievements'].includes(l.id))} agentStatus={status} />
      <ChatWidget agent={agent} status={status} data={portfolio} openSignal={chatSignal} />
      {paletteOpen && (
        <CommandPalette open onClose={() => setPaletteOpen(false)} links={NAV}
          email={contact.email} socials={socials} onAsk={() => setChatSignal((n) => n + 1)} />
      )}
    </div>
  )
}
