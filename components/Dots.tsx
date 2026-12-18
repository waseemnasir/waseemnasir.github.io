'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Engine } from '@/lib/dots/engine'
import { dots } from '@/lib/dots/store'

gsap.registerPlugin(ScrollTrigger)

// Two canvases: one behind the page with the backdrop and most of the dots, one
// in front for the few that pass between the reader and the text.
export function Dots() {
  const back = useRef<HTMLCanvasElement>(null)
  const front = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine>(null)
  const path = usePathname()
  const [life, setLife] = useState(0)

  // Phones drop the graphics context of pages left in the background. When it
  // comes back, start again.
  useEffect(() => {
    const canvas = back.current!
    const lost = (e: Event) => e.preventDefault()
    const restored = () => setLife((n) => n + 1)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    front.current!.addEventListener('webglcontextlost', lost)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [])

  useEffect(() => {
    let stopped = false
    let stop = () => {}
    const root = document.documentElement
    // No WebGL2: show the still pictures instead.
    const fail = (err: unknown) => {
      stop()
      console.warn(err)
      root.dataset.dots = 'off'
      ScrollTrigger.refresh() // the page is much shorter now
    }
    import('@/lib/dots/engine')
      .then(({ Engine }) => {
        if (stopped) return
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
        // The browser's own bars, and the edge shown when scrolling past the end,
        // take the colour of the backdrop.
        dots.onTint = (bar, page) => {
          document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar)
          root.style.backgroundColor = page
        }
        const e = new Engine(back.current!, front.current!, calm)
        engine.current = e
        const tick = (_: number, ms: number) => {
          try {
            if (e.frame(ms / 1000) && root.dataset.dots !== 'on') root.dataset.dots = 'on'
          } catch (err) {
            fail(err)
          }
        }
        const move = (ev: PointerEvent) => e.move(ev.clientX, ev.clientY)
        const tap = (ev: MouseEvent) => {
          if (!(ev.target as Element).closest('a, button, input, label')) e.tap(ev.clientX, ev.clientY)
        }
        const watch = new ResizeObserver(e.resize)
        watch.observe(back.current!)
        gsap.ticker.add(tick)
        addEventListener('pointermove', move, { passive: true })
        document.addEventListener('pointerleave', e.leave)
        addEventListener('click', tap)
        stop = () => {
          gsap.ticker.remove(tick)
          watch.disconnect()
          removeEventListener('pointermove', move)
          document.removeEventListener('pointerleave', e.leave)
          removeEventListener('click', tap)
          e.destroy()
          engine.current = null
          dots.onTint = null
        }
      })
      .catch(fail)
    return () => {
      stopped = true
      stop()
    }
  }, [life])

  useEffect(() => {
    engine.current?.scan()
  }, [path])

  return (
    <>
      <canvas ref={back} className="dots dots-back" aria-hidden />
      <canvas ref={front} className="dots dots-front" aria-hidden />
    </>
  )
}
