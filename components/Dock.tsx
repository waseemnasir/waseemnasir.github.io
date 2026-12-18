'use client'

import { usePathname } from 'next/navigation'
import { jobs, projects, site, skills } from '@/lib/content'
import { Go } from './TextLink'

// Navigation that floats at the bottom of the window.
export function Dock() {
  const home = usePathname() === '/'
  const to = (id: string) => (home ? `#${id}` : `/#${id}`)
  const teams = jobs.filter((j) => j.points.length).length
  return (
    <nav className="dock" aria-label="Main">
      <Go href={home ? '#top' : '/'} className="dock-orb" aria-label="Back to the start" data-tip="Back to the start" />
      <Go href={to('cv')} data-tip={`${skills.length} kinds of work, and the tools for each`}>
        CV
      </Go>
      <Go href={to('work')} data-tip={`${projects.length} projects`}>
        Work
      </Go>
      <Go href={to('experience')} data-tip={`Five years, ${teams} teams`}>
        Experience
      </Go>
      <a className="dock-main" href={`mailto:${site.email}`} data-tip={site.email}>
        Email me
      </a>
    </nav>
  )
}
