'use client'

import { retip } from './Tips'

export function CopyButton({ text, what }: { text: string; what: string }) {
  const label = `Copy the ${what}`
  const copy = async (el: HTMLButtonElement) => {
    await navigator.clipboard.writeText(text)
    el.dataset.tip = 'Copied'
    retip(el)
    setTimeout(() => (el.dataset.tip = label), 1800)
  }
  return (
    <button type="button" className="round" aria-label={label} data-tip={label} onClick={(e) => copy(e.currentTarget)}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M9 9h10v11H9z M15 9V4H5v11h4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
