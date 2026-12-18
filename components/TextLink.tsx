import Link from 'next/link'
import type { ComponentProps } from 'react'

// Picks the right kind of link: plain for mail, phone, files, other sites and
// places on this page, Next's own for other pages.
export function Go(props: ComponentProps<typeof Link>) {
  const href = String(props.href)
  if (!/^(https?:|mailto:|tel:|#)|\.pdf$/.test(href)) return <Link {...props} />
  const out = href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
  return <a {...(props as ComponentProps<'a'>)} {...out} href={href} />
}

// A link with a thin line that redraws itself on hover.
export const TextLink = ({ className = '', ...rest }: ComponentProps<typeof Link>) => (
  <Go {...rest} className={`link ${className}`} />
)

// An address the way people write it.
export const plain = (url: string) => url.replace(/^https:\/\/(www\.)?/, '')
