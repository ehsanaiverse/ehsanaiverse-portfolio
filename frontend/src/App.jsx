import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import AgentChat from './components/AgentChat.jsx'
import Footer from './components/Footer.jsx'
import { useTheme } from './hooks/useTheme.js'
import { useAgentStatus } from './hooks/useAgentStatus.js'
import portfolio from './data/portfolio.json'

export default function App() {
  const { theme, toggle } = useTheme()
  const status = useAgentStatus()
  const { profile, contact, socials } = portfolio

  return (
    <div className="flex min-h-screen flex-col bg-page text-fg">
      <a
        href="#main"
        className="absolute left-4 top-4 z-10 -translate-y-24 rounded-md bg-accent px-4 py-2 font-medium text-accent-fg focus:translate-y-0"
      >
        Skip to main content
      </a>
      <Navbar name={profile.name} theme={theme} onToggleTheme={toggle} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero profile={profile} status={status}>
          <AgentChat status={status} />
        </Hero>
      </main>
      <Footer name={profile.name} email={contact.email} socials={socials} />
    </div>
  )
}
