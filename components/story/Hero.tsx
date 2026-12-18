'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { site } from '@/lib/content'
import { Cap } from '../Reveal'
import { Go } from '../TextLink'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function Hero() {
  const ref = useRef<HTMLElement>(null)

  // Leaving the hero, the two words drift apart and go out of focus.
  useGSAP(
    () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const scrub = { trigger: ref.current, start: 'top top', end: '80% top', scrub: 0.5 }
      gsap.utils.toArray<HTMLElement>('.word', ref.current).forEach((w, i) => {
        gsap.fromTo(
          w,
          { xPercent: 0, opacity: 1, filter: 'blur(0px)' },
          { xPercent: i ? 34 : -34, opacity: 0, filter: 'blur(14px)', ease: 'power1.in', scrollTrigger: scrub },
        )
      })
      gsap.fromTo(
        '.lead, .pill',
        { opacity: 1, y: 0 },
        { opacity: 0, y: -24, ease: 'power1.in', scrollTrigger: { ...scrub, end: '40% top' } },
      )
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="hero" id="top" data-scene="hero" data-from={390} data-to={450}>
      <h1 className="name" aria-label={site.name} data-stage>
        {site.name.split(' ').map((w) => (
          <span className="word" key={w} aria-hidden>
            <span className="line">
              <Cap>{w}</Cap>
            </span>
          </span>
        ))}
      </h1>
      <p className="lead">
        Senior full-stack engineer in Lahore. Five years of web, mobile and AI software, from the database to the
        screen.
      </p>
      <p className="pill">
        <span>My CV, skill by skill</span>
        <Go href="#cv">Read it</Go>
        <Go href={site.cv} download aria-label="Download my CV as a PDF">
          PDF
        </Go>
      </p>
    </section>
  )
}
