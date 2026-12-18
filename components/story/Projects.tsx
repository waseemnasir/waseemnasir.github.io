'use client'

import { useRef, ViewTransition } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { projects, type Project } from '@/lib/content'
import { dots } from '@/lib/dots/store'
import { ProjectName } from '../ProjectName'
import { Title } from '../Reveal'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const still = (slug: string) => `url(/stills/${slug}.webp)`

// What the tooltip says beside a project: what changed, or what it is made of.
const peek = (p: Project) =>
  p.results
    ? p.results.slice(0, 2).map((r) => `${r.value} ${r.label}`).join(', ')
    : p.stack.slice(0, 4).join(', ')

export function Projects() {
  const ref = useRef<HTMLElement>(null)

  const show = (slug: string) => {
    dots.figure = slug
    ref.current?.style.setProperty('--still', still(slug))
    ref.current?.querySelectorAll<HTMLElement>('[data-slug]').forEach((el) => {
      el.dataset.on = String(el.dataset.slug === slug)
    })
  }

  // The row in the middle of the screen is the one being shown.
  useGSAP(
    () => {
      show(dots.figure) // coming back from a project page: keep its picture up
      gsap.utils.toArray<HTMLElement>('[data-slug]', ref.current).forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: () => `top ${innerWidth > 800 ? 56 : 46}%`,
          end: () => `bottom ${innerWidth > 800 ? 56 : 46}%`,
          onToggle: (s) => s.isActive && show(el.dataset.slug!),
        })
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="projects" id="work" data-scene="projects" data-from={1020} data-to={1090} style={{ '--still': still(projects[0].slug) } as React.CSSProperties}>
      <div className="projects-stage">
        <div className="stage" data-stage />
      </div>
      <div className="projects-list">
        <Title>Selected work</Title>
        <ul>
          {projects.map((p, i) => (
            <li key={p.slug} id={`work-${p.slug}`} data-slug={p.slug} data-on={i === 0}>
              <Link
                href={`/work/${p.slug}`}
                data-tip={peek(p)}
                data-tip-head={p.results ? 'What changed' : 'Built with'}
                data-tip-follow=""
                onPointerEnter={(e) => e.pointerType === 'mouse' && show(p.slug)}
                onFocus={() => show(p.slug)}
              >
                <span className="slot" data-slot={p.slug} />
                <ViewTransition name={`title-${p.slug}`} share="title" default="none">
                  <span className="fit">
                    <ProjectName>{p.name}</ProjectName>
                  </span>
                </ViewTransition>
                <span className="project-line">{p.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
