import { awards, certificates } from '@/lib/content'
import { Title } from '../Reveal'

const lists = [
  { title: 'Certificates', items: certificates },
  { title: 'Awards', items: awards },
]

export function Awards() {
  return (
    <section className="awards night" data-scene="awards" data-from={1200} data-to={1230}>
      {lists.map((l) => (
        <div key={l.title}>
          <Title>{l.title}</Title>
          <ul>
            {l.items.map((r) => (
              <li key={r.what}>
                <b>{r.what}</b>
                <span>{r.who}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
