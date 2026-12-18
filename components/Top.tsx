'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { site } from '@/lib/content'
import { dots } from '@/lib/dots/store'
import { TextLink, plain } from './TextLink'

const HOURS = Array.from({ length: 20 }, (_, i) => i + 5) // 5 am to midnight
const WIDTH = 84 // px per hour

// The top of the window: the name, the hour on a ruler, and two links.
export function Top() {
  const bar = useRef<HTMLElement>(null)
  const strip = useRef<HTMLSpanElement>(null)
  const home = usePathname() === '/'

  useEffect(() => {
    let at = ''
    let where = ''
    dots.onClock = (scene, minutes, dark) => {
      const x = `translate3d(${(-(minutes / 60 - HOURS[0]) * WIDTH).toFixed(1)}px, 0, 0)`
      if (x !== at) strip.current!.style.transform = at = x
      const now = `${scene} ${dark}`
      if (now === where) return
      where = now
      bar.current!.dataset.hero = String(scene === 'hero')
      document.documentElement.dataset.dark = String(dark)
    }
    return () => {
      dots.onClock = null
    }
  }, [])

  return (
    <>
    <div className="veil" aria-hidden />
    <header className="top" ref={bar} data-hero={home}>
      <TextLink href={home ? '#top' : '/'} className="top-name">
        {site.name}
      </TextLink>
      <div className="ruler" aria-hidden>
        <span className="ruler-strip" ref={strip}>
          {HOURS.map((h, i) => (
            <span key={h} style={{ left: i * WIDTH }}>
              {((h + 11) % 12) + 1} {h < 12 || h === 24 ? 'AM' : 'PM'}
            </span>
          ))}
        </span>
      </div>
      <nav aria-label="Profiles">
        <a className="round" href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub" data-tip-head="GitHub" data-tip={plain(site.github)}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M12 2.2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.9-1.29 2.75-1.02 2.75-1.02.54 1.38.2 2.4.1 2.65.64.7 1.02 1.6 1.02 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2.2Z" />
          </svg>
        </a>
        <a className="round" href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" data-tip-head="LinkedIn" data-tip={plain(site.linkedin)}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M6.94 8.75H3.9v10.9h3.04V8.75ZM5.42 4a1.77 1.77 0 1 0 0 3.54 1.77 1.77 0 0 0 0-3.54Zm14.68 9.42c0-3.3-1.76-4.84-4.11-4.84-1.9 0-2.74 1.04-3.22 1.78V8.75H9.74c.04.86 0 10.9 0 10.9h3.03v-6.09c0-.27.02-.54.1-.74.22-.54.71-1.1 1.54-1.1 1.09 0 1.52.83 1.52 2.05v5.88h3.04l.13-6.23Z" />
          </svg>
        </a>
      </nav>
    </header>
    </>
  )
}
