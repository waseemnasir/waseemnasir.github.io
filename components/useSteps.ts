'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

// Follows the scroll through a pinned scene. `data-step` on the section counts
// how many of the marks (0..1) have been passed, so CSS can react to it.
export function useSteps(marks: number[], onProgress?: (p: number) => void) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(() => {
    const el = ref.current!
    const read = (p: number) => {
      const step = String(marks.filter((m) => p >= m).length)
      if (el.dataset.step !== step) el.dataset.step = step
      onProgress?.(p)
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => read(s.progress),
      onRefresh: (s) => read(s.progress),
    })
    read(st.progress)
  })
  return ref
}
