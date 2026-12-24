'use client'

import { useEffect, useRef, useState } from 'react'
import { queries } from '@/lib/content'
import { dots } from '@/lib/dots/store'
import { Reveal, Title } from '../Reveal'
import { Rich } from '../Rich'
import { useSteps } from '../useSteps'

const steps = [
  'Every resume becomes a point in space. Similar people end up close together.',
  'The question becomes a point too, and lands among them.',
  'Cosine similarity finds the nearest resumes.',
  'Near is not always right, so a second model reads the shortlist and re-ranks it.',
  'The answer streams back while it is still being written.',
]
const groups = ['React', 'Python', 'Finance', 'Data', 'Sales', 'Design']

export function ResumeSearch() {
  const [q, setQ] = useState(0)
  const answer = useRef<HTMLParagraphElement>(null)
  const typed = useRef(0)
  const type = () => {
    for (const w of answer.current?.children ?? []) {
      const el = w as HTMLElement
      el.dataset.on = String(Number(el.dataset.at) <= typed.current)
    }
  }
  const ref = useSteps([0.16, 0.34, 0.68, 0.82], (p) => {
    typed.current = (p - 0.82) / 0.12
    type()
  })

  useEffect(() => {
    dots.query = q
    type()
  }, [q])

  const words = queries[q].answer.split(' ')
  return (
    <section ref={ref} className="scene search" data-scene="search" data-step="0" data-from={840} data-to={865} style={{ '--len': 3.7 } as React.CSSProperties}>
      <div className="pin">
        <div className="copy">
          <Title>A search that goes by meaning.</Title>
          <Reveal delay={0.25}>
            This is Resume Assistant, the search our team at TMC built for HR. SmartHire, a client project, finds people by meaning too.
          </Reveal>
          <ol className="steps">
            {steps.map((s) => (
              <li key={s}>
                <Rich>{s}</Rich>
              </li>
            ))}
          </ol>
          <fieldset className="asks">
            <legend>Ask for</legend>
            {queries.map((x, i) => (
              <label key={x.ask}>
                <input type="radio" name="ask" checked={i === q} onChange={() => setQ(i)} />
                <span className="long">{x.ask}</span>
                <span className="short">{x.short}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="stage-box">
          <div className="stage" data-stage />
          <p className="answer" ref={answer}>
            {words.map((w, i) => (
              <span key={`${q}-${i}`} data-at={(i + 1) / words.length}>
                {w}{' '}
              </span>
            ))}
          </p>
          <p className="note">The people here are made up.</p>
        </div>
        {groups.map((g, i) => (
          <p className="group" key={g} data-label={`group-${i}`} aria-hidden>
            <span>{g}</span>
          </p>
        ))}
        <p className="result ask" data-label="ask">
          <span>{queries[q].ask}</span>
        </p>
        {queries[q].people.map((p, i) => (
          <p className="result" key={i} data-label={`row-${i}`}>
            <span>{p}</span>
          </p>
        ))}
      </div>
    </section>
  )
}
