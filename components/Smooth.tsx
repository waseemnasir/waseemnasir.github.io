'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let scroller: Lenis | null = null

// Scrolls to a place on the page, at once for people who asked for less motion.
export const glide = (top: number, seconds: number) =>
  scroller ? scroller.scrollTo(top, { duration: seconds }) : scrollTo({ top, behavior: 'instant' })

export function Smooth() {
  const path = usePathname()
  const entry = useRef<unknown>(null) // what Next keeps in the browser history for this page

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({
      lerp: 0.11,
      // A jump across the page is a time-lapse of the day, so give it a moment.
      anchors: { duration: 2.2, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) },
    })
    scroller = lenis
    const raf = (t: number) => lenis.raf(t * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(raf, false, true)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      scroller = null
    }
  }, [])

  useEffect(() => {
    entry.current = history.state
    ScrollTrigger.refresh()
  }, [path])

  // Links to a place on this page leave a #place in the address. With that still
  // there, the back button would return to the place, or get stuck, because Next
  // does not know the entry. So it is tidied up before the page is left.
  useEffect(() => {
    const leave = (e: MouseEvent) => {
      const a = (e.target as Element).closest('a')
      if (location.hash && a?.origin === location.origin && a.pathname !== location.pathname)
        history.replaceState(entry.current, '', location.pathname)
    }
    document.addEventListener('click', leave, true)
    return () => document.removeEventListener('click', leave, true)
  }, [])

  return null
}
