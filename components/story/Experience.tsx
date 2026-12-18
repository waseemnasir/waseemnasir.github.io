import { jobs } from '@/lib/content'
import { Reveal, Title } from '../Reveal'
import { Rich } from '../Rich'

export function Experience() {
  return (
    <section className="experience" id="experience" data-scene="experience" data-from={1110} data-to={1170}>
      <div className="strand" data-stage />
      <div className="jobs">
        <Title>Five years, three teams</Title>
        <ol>
          {jobs.map((j) => (
            <li key={j.company}>
              <Reveal as="h3">{j.company}</Reveal>
              <p className="job-title">
                {j.title}
                <span>{j.when}</span>
              </p>
              {j.points.length > 0 && (
                <ul>
                  {j.points.map((p) => (
                    <li key={p}>
                      <Rich>{p}</Rich>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
