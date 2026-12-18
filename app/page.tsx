import { ViewTransition } from 'react'
import { Awards } from '@/components/story/Awards'
import { CheckIn } from '@/components/story/CheckIn'
import { Contact } from '@/components/story/Contact'
import { Cv } from '@/components/story/Cv'
import { Experience } from '@/components/story/Experience'
import { Hero } from '@/components/story/Hero'
import { Projects } from '@/components/story/Projects'
import { ResumeSearch } from '@/components/story/ResumeSearch'
import { site, skills } from '@/lib/content'

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: 'Senior Full-Stack Software Engineer',
  address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' },
  alumniOf: 'University of the Punjab',
  knowsAbout: skills.flatMap((s) => [s.name, ...s.tools]),
  sameAs: [site.linkedin, site.github],
}

export default function Home() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <Hero />
        <Cv />
        <CheckIn />
        <ResumeSearch />
        <Projects />
        <Experience />
        <Awards />
        <Contact />
      </main>
    </ViewTransition>
  )
}
