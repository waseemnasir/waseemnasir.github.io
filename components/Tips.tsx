'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'

// One tooltip for the whole page. Anything with `data-tip` gets it on hover, on
// keyboard focus and on tap. With `data-tip-follow` it trails the cursor.

let showAgain: ((el: HTMLElement) => void) | null = null

// For triggers whose text changes while the tooltip is open ("Copied").
export const retip = (el: HTMLElement) => showAgain?.(el)

export function Tips() {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current!
    const card = el.firstElementChild as HTMLElement
    const text = card.querySelector<HTMLElement>('.tip-text')!
    const head = card.querySelector<HTMLElement>('.tip-head')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const glideX = gsap.quickTo(el, 'x', { duration: calm ? 0 : 0.5, ease: 'power3' })
    const glideY = gsap.quickTo(el, 'y', { duration: calm ? 0 : 0.5, ease: 'power3' })
    let on: HTMLElement | null = null
    let timer = 0

    const fit = (x: number, w: number) => Math.max(12, Math.min(innerWidth - w - 12, x))

    const anchor = (t: HTMLElement) => {
      const r = t.getBoundingClientRect()
      const { offsetWidth: w, offsetHeight: h } = card
      const under = r.top - h - 14 < 8
      const x = fit(r.left + r.width / 2 - w / 2, w)
      card.dataset.side = under ? 'under' : 'over'
      card.style.setProperty('--tip-x', `${r.left + r.width / 2 - x}px`)
      gsap.set(el, { x, y: under ? r.bottom + 12 : r.top - h - 12 })
    }
    const trail = (x: number, y: number, jump: boolean) => {
      const { offsetWidth: w, offsetHeight: h } = card
      const tx = x + w + 34 > innerWidth ? x - w - 20 : x + 20
      const ty = Math.max(8, Math.min(innerHeight - h - 8, y - h / 2))
      if (jump) gsap.set(el, { x: tx, y: ty })
      glideX(tx, jump ? tx : undefined)
      glideY(ty, jump ? ty : undefined)
    }

    const open = (t: HTMLElement, at?: { x: number; y: number }) => {
      clearTimeout(timer)
      const again = on === t
      if (on && !again) on.removeAttribute('aria-describedby')
      on = t
      head.textContent = t.dataset.tipHead ?? ''
      text.textContent = t.dataset.tip ?? ''
      t.setAttribute('aria-describedby', 'tip')
      const follow = 'tipFollow' in t.dataset && at
      card.dataset.side = follow ? 'beside' : 'over'
      if (follow) trail(at.x, at.y, !again)
      else {
        gsap.killTweensOf(el)
        anchor(t)
      }
      card.dataset.on = 'true'
      el.removeAttribute('aria-hidden')
    }
    const close = () => {
      clearTimeout(timer)
      on?.removeAttribute('aria-describedby')
      on = null
      card.dataset.on = 'false'
      el.setAttribute('aria-hidden', 'true')
    }
    const owner = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>('[data-tip]') ?? null

    // Scrolling slides things under a resting cursor. Only a cursor that moved counts.
    let rest = ''
    const over = (e: PointerEvent) => {
      const spot = `${e.clientX},${e.clientY}`
      if (e.pointerType === 'touch' || spot === rest) return
      rest = spot
      const t = owner(e)
      if (t === on) return clearTimeout(timer)
      clearTimeout(timer)
      if (t) timer = window.setTimeout(() => open(t, { x: e.clientX, y: e.clientY }), on ? 0 : 110)
      else if (on) timer = window.setTimeout(close, 70)
    }
    const move = (e: PointerEvent) => {
      rest = `${e.clientX},${e.clientY}`
      if (on && 'tipFollow' in on.dataset && e.pointerType !== 'touch') trail(e.clientX, e.clientY, false)
    }
    const focus = (e: FocusEvent) => {
      const t = owner(e)
      if (t && t.matches(':focus-visible')) open(t)
    }
    const tap = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      const t = owner(e)
      if (t?.classList.contains('term') && t !== on) open(t)
      else if (on) close()
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    let last = scrollY
    const scroll = () => {
      if (on && Math.abs(scrollY - last) > 24) close()
      if (!on) last = scrollY
    }

    showAgain = (t) => open(t)
    document.addEventListener('pointerover', over)
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', close)
    document.addEventListener('pointerup', tap)
    document.addEventListener('keydown', key)
    addEventListener('scroll', scroll, { passive: true })
    return () => {
      close()
      showAgain = null
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', close)
      document.removeEventListener('pointerup', tap)
      document.removeEventListener('keydown', key)
      removeEventListener('scroll', scroll)
    }
  }, [])

  return (
    <div ref={box} className="tip" id="tip" role="tooltip" aria-hidden>
      <div className="tip-card" data-on="false">
        <b className="tip-head" />
        <span className="tip-text" />
      </div>
    </div>
  )
}

// A word with an explanation behind it.
export function Term({ tip, children }: { tip: string; children: ReactNode }) {
  return (
    <span className="term" data-tip={tip} tabIndex={0}>
      {children}
    </span>
  )
}
