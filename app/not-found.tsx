import { Title } from '@/components/Reveal'
import { TextLink } from '@/components/TextLink'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="lost" data-scene="hero" data-from={390} data-to={390}>
      <Title as="h1">Nothing here.</Title>
      <p>There is no page at this address.</p>
      <p className="links">
        <TextLink href="/">Back to the start</TextLink>
      </p>
    </main>
  )
}
