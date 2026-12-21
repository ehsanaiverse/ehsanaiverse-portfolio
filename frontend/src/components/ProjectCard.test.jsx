import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import ProjectCard from './ProjectCard.jsx'

const project = {
  id: 'demo',
  name: 'Demo App',
  summary: 'A demo summary.',
  note: 'A label line.',
  credit: 'Built with a friend.',
  facts: ['Stack: Python, React', 'Hidden fact', 'First highlight', 'Second highlight'],
  caseStudy: { problem: 'A real problem.', built: 'What was built.', outcome: 'The outcome.' },
  gaps: ['A known limit', 'Another limit'],
  links: [
    { label: 'Live', href: 'https://demo.example.com' },
    { label: 'GitHub', href: 'https://github.com/x/demo' },
  ],
}

describe('ProjectCard', () => {
  it('is an article named by its h3 with summary, label and credit', () => {
    render(<ProjectCard project={project} />)
    const card = screen.getByRole('article', { name: 'Demo App' })
    expect(within(card).getByRole('heading', { level: 3, name: 'Demo App' })).toBeInTheDocument()
    for (const text of ['A demo summary.', 'A label line.', 'Built with a friend.']) {
      expect(within(card).getByText(text)).toBeInTheDocument()
    }
  })

  it('looks like a card: surface background, border and padding', () => {
    render(<ProjectCard project={project} />)
    const card = screen.getByRole('article')
    for (const cls of ['bg-surface', 'border', 'border-edge', 'rounded-3xl', 'card-lift']) expect(card).toHaveClass(cls)
  })

  it('shows the stack fact as small tech chips, not as a bullet', () => {
    render(<ProjectCard project={project} />)
    const chips = within(screen.getByRole('list', { name: 'Tech stack' })).getAllByRole('listitem')
    expect(chips.map((c) => c.textContent)).toEqual(['Python', 'React'])
    expect(screen.queryByText(/^Stack:/)).not.toBeInTheDocument()
  })

  it('shows an expandable case study: problem, built, outcome', () => {
    render(<ProjectCard project={project} />)
    expect(screen.getByText('Case study')).toBeInTheDocument()
    for (const text of ['A real problem.', 'What was built.', 'The outcome.']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.queryByText('Hidden fact')).not.toBeInTheDocument()
  })

  it('shows a real screenshot image when the project has one', () => {
    const withImage = { ...project, image: { src: '/projects/demo.png', alt: 'Demo App live site' } }
    render(<ProjectCard project={withImage} />)
    expect(screen.getByRole('img', { name: 'Demo App live site' })).toHaveAttribute('src', '/projects/demo.png')
  })

  it('puts the trade-offs on one short line', () => {
    render(<ProjectCard project={project} />)
    expect(screen.getByText('Trade-offs: A known limit; another limit.')).toBeInTheDocument()
  })

  it('renders each link as an external button named after the project', () => {
    render(<ProjectCard project={project} />)
    const live = screen.getByRole('link', { name: /^Live\s?\(Demo App, opens in new tab\)$/ })
    expect(live).toHaveAttribute('href', 'https://demo.example.com')
    expect(live).toHaveAttribute('target', '_blank')
    expect(live).toHaveClass('rounded-md', 'border')
    expect(screen.getByRole('link', { name: /^GitHub/ })).toHaveAttribute('href', 'https://github.com/x/demo')
  })

  it('leaves out the parts a project does not have, with no empty headings or lists', () => {
    const bare = { id: 'b', name: 'Bare', summary: 'Only a summary.', facts: [], gaps: [], links: [{ label: 'GitHub', href: 'https://github.com/x/b' }] }
    render(<ProjectCard project={bare} />)
    expect(screen.getAllByRole('list')).toHaveLength(1) // only the links
    expect(screen.queryByText(/trade-offs/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
