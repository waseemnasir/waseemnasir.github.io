import { Fragment } from 'react'
import { basics, glossary } from '@/lib/content'
import { Term } from './Tips'

const reader = (list: Record<string, string>) => {
  const tips = new Map(Object.entries(list).map(([word, tip]) => [word.toLowerCase(), tip]))
  const words = [...tips.keys()].sort((a, b) => b.length - a.length)
  const find = new RegExp(`(?<![\\w/])(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|')})(?![\\w/])`, 'gi')
  return { tips, find }
}
const text = reader(glossary)
const list = reader({ ...glossary, ...basics })

// Plain text in, text with explained words out. Each word is explained once.
export function Rich({ children, tools }: { children: string; tools?: boolean }) {
  const { tips, find } = tools ? list : text
  const seen = new Set<string>()
  return children.split(find).map((part, i) => {
    const tip = i % 2 ? tips.get(part.toLowerCase()) : undefined
    if (!tip || seen.has(tip)) return <Fragment key={i}>{part}</Fragment>
    seen.add(tip)
    return (
      <Term key={i} tip={tip}>
        {part}
      </Term>
    )
  })
}
