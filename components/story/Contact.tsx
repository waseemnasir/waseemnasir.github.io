import { site } from '@/lib/content'
import { CopyButton } from '../CopyButton'
import { Title } from '../Reveal'
import { TextLink, plain } from '../TextLink'

export function Contact() {
  return (
    <section className="contact night" id="contact" data-scene="contact" data-from={1320} data-to={1320}>
      <div className="contact-stage" data-stage />
      <div className="contact-copy">
        <Title>Let’s talk.</Title>
        <div className="reach">
          <p>
            <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink>
            <CopyButton text={site.email} what="address" />
          </p>
          <p>
            <TextLink href={`tel:${site.phone.replaceAll(' ', '')}`}>{site.phone}</TextLink>
            <CopyButton text={site.phone} what="number" />
          </p>
        </div>
        <p className="links">
          <TextLink href={site.linkedin}>{plain(site.linkedin)}</TextLink>
          <TextLink href={site.github}>{plain(site.github)}</TextLink>
        </p>
      </div>
    </section>
  )
}
