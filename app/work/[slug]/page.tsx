import { ViewTransition } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProjectName } from '@/components/ProjectName'
import { Rich } from '@/components/Rich'
import { TextLink } from '@/components/TextLink'
import { projects } from '@/lib/content'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)
  return p ? { title: p.name, description: `${p.line}. ${p.body[0].text}` } : {}
}

export default async function Work({ params }: Props) {
  const { slug } = await params
  const at = projects.findIndex((x) => x.slug === slug)
  if (at < 0) notFound()
  const p = projects[at]
  const next = projects[(at + 1) % projects.length]

  return (
    <ViewTransition key={slug} enter="page" exit="page" default="none">
      <main
        className="case"
        data-scene={`figure:${slug}`}
        data-from={1050}
        data-to={1080}
        style={{ '--still': `url(/stills/${slug}.webp)` } as React.CSSProperties}
      >
        <div className="case-stage">
          <div className="stage" data-stage />
        </div>
        <article>
          <p className="back">
            <TextLink href={`/#work-${slug}`}>All work</TextLink>
          </p>
          <ViewTransition name={`title-${slug}`} share="title" default="none">
            <h1 className="fit" data-on style={{ '--n': p.name.length } as React.CSSProperties}>
              <ProjectName>{p.name}</ProjectName>
            </h1>
          </ViewTransition>
          <p className="case-line">{p.line}</p>
          <p className="case-meta">{[p.context, p.role].filter(Boolean).join('. ')}.</p>
          {p.results && (
            <dl className="results">
              {p.results.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {p.body.map((b) => (
            <section key={b.heading}>
              <h2>{b.heading}</h2>
              <p>
                <Rich>{b.text}</Rich>
              </p>
            </section>
          ))}
          <section>
            <h2>Built with</h2>
            <p>
              <Rich>{p.stack.join(', ')}</Rich>
            </p>
          </section>
          <p className="next">
            <span>Next</span>
            <Link href={`/work/${next.slug}`} data-on>
              <ViewTransition name={`title-${next.slug}`} share="title" default="none">
                <span className="fit next-name">
                  <ProjectName>{next.name}</ProjectName>
                </span>
              </ViewTransition>
            </Link>
          </p>
        </article>
      </main>
    </ViewTransition>
  )
}
