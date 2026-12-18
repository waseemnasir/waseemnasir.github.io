'use client'

import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

type Props = {
  as?: 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  children: ReactNode
  delay?: number
}

// Text that comes out of the light, line by line, behind a soft edge. Inside a
// pinned scene it waits for the scene.
export function Reveal({ as: Tag = 'p', className, children, delay = 0 }: Props) {
  const ref = useRef<HTMLHeadingElement>(null)

  useGSAP((_, contextSafe) => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pinned = el.closest('.pin')?.parentElement
    const split = contextSafe!(() => {
      SplitText.create(el, {
        type: 'lines',
        linesClass: 'line',
        aria: 'none', // whole lines still read normally
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.lines,
            { '--wipe': 0, y: 10 },
            {
              '--wipe': 1,
              y: 0,
              duration: 1.5,
              delay,
              stagger: 0.13,
              ease: 'power2.out',
              onComplete: () => self.lines.forEach((l) => (l as HTMLElement).classList.add('done')),
              scrollTrigger: pinned ? { trigger: pinned, start: 'top 42%' } : { trigger: el, start: 'top 86%' },
            },
          ),
      })
    })
    // Splitting is slow on phones, so it waits until the text is about to be seen.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        split()
      },
      { rootMargin: '70% 0px' },
    )
    near.observe(el)
    return () => near.disconnect()
  })

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

// A heading whose first letter is written by hand. It comes out of the light in
// one sweep.
export function Title({ as: Tag = 'h2', children }: { as?: 'h1' | 'h2'; children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useGSAP(() => {
    const el = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const pinned = el.closest('.pin')?.parentElement
    gsap.fromTo(
      el,
      { '--wipe': 0 },
      {
        '--wipe': 1,
        duration: 1.9,
        ease: 'power2.inOut',
        onComplete: () => el.classList.add('done'),
        scrollTrigger: pinned ? { trigger: pinned, start: 'top 46%' } : { trigger: el, start: 'top 88%' },
      },
    )
  })

  return (
    <Tag ref={ref} className="title">
      <Cap>{children}</Cap>
    </Tag>
  )
}

export function Cap({ children }: { children: string }) {
  return (
    <>
      <span className="cap" data-letter={children[0]}>
        {children[0]}
      </span>
      {children.slice(1)}
    </>
  )
}
