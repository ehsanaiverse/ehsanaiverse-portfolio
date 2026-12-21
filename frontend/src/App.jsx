import { useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Projects from './components/Projects.jsx'
import Hackathon from './components/Hackathon.jsx'
import Timeline from './components/Timeline.jsx'
import About from './components/About.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import AskDock from './components/AskDock.jsx'
import { useTheme } from './hooks/useTheme.js'
import { useAgentStatus } from './hooks/useAgentStatus.js'
import { useActiveSection } from './hooks/useActiveSection.js'
import { useAskAgent } from './hooks/useAskAgent.js'
import portfolio from './data/portfolio.json'

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'journey', label: 'Journey' },
  { id: 'hackathon', label: 'Hackathon' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]
const NAV_IDS = NAV.map((link) => link.id)

export default function App() {
  const [dockOpen, setDockOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const status = useAgentStatus()
  const active = useActiveSection(NAV_IDS)
  const agent = useAskAgent({ status })
  const { profile, contact, socials, projects, timeline } = portfolio

  return (
    <>
    <div inert={dockOpen} className="flex min-h-screen flex-col bg-page text-fg">
      <a
        href="#main"
        className="absolute left-4 top-4 z-30 -translate-y-24 rounded-md bg-accent px-4 py-2 font-medium text-accent-fg focus:translate-y-0"
      >
        Skip to main content
      </a>
      <Navbar name={profile.name} theme={theme} onToggleTheme={toggle} links={NAV} active={active} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero profile={profile} email={contact.email} socials={socials} onAsk={() => setDockOpen(true)} />
        <Projects projects={projects} />
        <Timeline items={timeline} />
        <Hackathon projects={projects} />
        <About profile={profile} />
        <Contact email={contact.email} socials={socials} />
      </main>
      <Footer name={profile.name} socials={socials} />
    </div>
    <AskDock agent={agent} status={status} open={dockOpen} onOpenChange={setDockOpen} />
    </>
  )
}
