import ThemeToggle from './ThemeToggle.jsx'

export default function Navbar({ name, theme, onToggleTheme }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <p className="font-heading text-lg font-semibold tracking-tight">{name}</p>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  )
}
