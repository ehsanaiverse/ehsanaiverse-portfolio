import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import Projects from './Projects.jsx'
import Hackathon from './Hackathon.jsx'
import portfolio from '../data/portfolio.json'

describe('Projects (Work section)', () => {
  it('is the #work section with an h2 and one article per work project, best first', () => {
    render(<Projects projects={portfolio.projects} />)
    const section = screen.getByRole('region', { name: 'Selected work' })
    expect(section).toHaveAttribute('id', 'work')
    const names = within(section).getAllByRole('article').map((a) => within(a).getByRole('heading', { level: 3 }).textContent)
    expect(names).toEqual(['CareerCopilot AI', 'Social Media Auto-Poster', 'Blood-Coord'])
  })

  it('does not show the hackathon project', () => {
    render(<Projects projects={portfolio.projects} />)
    expect(screen.queryByText('DawaCheck Rx')).not.toBeInTheDocument()
  })

  it('renders nothing when there is no work project', () => {
    const { container } = render(<Projects projects={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('Hackathon strip', () => {
  it('is the #hackathon section with the event line and a repo link', () => {
    render(<Hackathon projects={portfolio.projects} />)
    const section = screen.getByRole('region', { name: 'Hackathon' })
    expect(section).toHaveAttribute('id', 'hackathon')
    expect(within(section).getByText('DawaCheck Rx')).toBeInTheDocument()
    expect(within(section).getByText(/Haripur Builders Hack Day, 5 Dec 2026, team of 3\./)).toBeInTheDocument()
    expect(within(section).getByRole('link', { name: /^GitHub/ })).toHaveAttribute('href', 'https://github.com/ehsanaiverse/dawacheck-rx')
  })

  it('renders nothing when there is no hackathon project', () => {
    const { container } = render(<Hackathon projects={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
