'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { projects, site, skills } from '@/lib/content'
import { dots } from '@/lib/dots/store'
import { ProjectName } from '../ProjectName'
import { Cap, Reveal, Title } from '../Reveal'
import { Rich } from '../Rich'
import { glide } from '../Smooth'
import { TextLink } from '../TextLink'
import { useSteps } from '../useSteps'

const GLIDE = 0.9 // seconds
const used = (slug: string) => {
  const p = projects.find((x) => x.slug === slug)
  return p ? <TextLink href={`/work/${slug}`}>{p.name}</TextLink> : slug
}

// The CV, one skill at a time. Scrolling goes through them in order; pointing at
// a name or choosing it goes straight there.
export function Cv() {
  const [at, setAt] = useState(0)
  const passed = useRef(0) // the skill the scroll position stands for
  const busy = useRef(0) // until then, scrolling is on its way to a chosen skill
  const wait = useRef(0)

  const ref = useSteps([], (p) => {
    const now = Math.min(skills.length - 1, Math.floor(p * skills.length))
    if (now === passed.current || performance.now() < busy.current) return
    setAt((passed.current = now))
  })

  useEffect(() => {
    dots.skill = skills[at].slug
  }, [at])

  const choose = (i: number) => {
    const el = ref.current!
    const top = el.getBoundingClientRect().top + scrollY
    busy.current = performance.now() + GLIDE * 1000
    setAt((passed.current = i))
    glide(top + ((el.offsetHeight - innerHeight) * (i + 0.5)) / skills.length, GLIDE)
  }

  return (
    <section ref={ref} className="scene cv" id="cv" data-scene="cv" data-from={465} data-to={515} style={{ '--len': 1 + skills.length * 0.46 } as CSSProperties}>
      <div className="pin">
        <div className="cv-side">
          <div className="cv-head">
            <Title>My CV, skill by skill</Title>
            <Reveal delay={0.25}>
              Five years as a full-stack engineer, on web, mobile and AI.{' '}
              <span className="pick">Pick a skill to see the tools and where I used them.</span>
            </Reveal>
          </div>
          <ul className="cv-list">
            {skills.map((s, i) => (
              <li key={s.slug} data-on={i === at}>
                <button
                  type="button"
                  aria-expanded={i === at}
                  aria-controls={`cv-${s.slug}`}
                  onClick={() => choose(i)}
                  onPointerEnter={(e) => {
                    // Only a mouse that rests here counts, not one passing through.
                    if (e.pointerType === 'mouse') wait.current = window.setTimeout(() => setAt(i), 90)
                  }}
                  onPointerLeave={() => clearTimeout(wait.current)}
                >
                  <ProjectName>{s.name}</ProjectName>
                </button>
              </li>
            ))}
          </ul>
          <p className="cv-file links">
            <TextLink href={site.cv} download>
              Download the PDF
            </TextLink>
            <TextLink href={`tel:${site.phone.replaceAll(' ', '')}`}>{site.phone}</TextLink>
          </p>
        </div>
        <div className="cv-show">
          <div className="stage" data-stage />
          <div className="cv-notes">
            {skills.map((s, i) => (
              <section key={s.slug} id={`cv-${s.slug}`} data-on={i === at}>
                <h3>
                  <Cap>{s.name}</Cap>
                </h3>
                <p className="did">
                  <Rich>{s.did}</Rich>
                </p>
                <ul className="kit" aria-label="Tools">
                  {s.tools.map((t, n) => (
                    <li key={t} style={{ '--i': n } as CSSProperties}>
                      <Rich tools>{t}</Rich>
                    </li>
                  ))}
                </ul>
                <p className="used">
                  <span>Used in</span>
                  {s.used.map((u) => (
                    <span key={u}>{used(u)}</span>
                  ))}
                </p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
