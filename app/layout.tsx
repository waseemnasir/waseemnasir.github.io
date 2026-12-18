import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Dock } from '@/components/Dock'
import { Dots } from '@/components/Dots'
import { Smooth } from '@/components/Smooth'
import { Tips } from '@/components/Tips'
import { Top } from '@/components/Top'
import { site } from '@/lib/content'
import './globals.css'

const display = localFont({ src: './fonts/LibreCaslonDisplay.woff2', variable: '--font-display' })
const script = localFont({ src: './fonts/ImperialScript-capitals.woff2', variable: '--font-script', adjustFontFallback: false })
const text = localFont({ src: './fonts/InstrumentSans.woff2', variable: '--font-text', weight: '400 700' })

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL once the site has a domain; link previews need it.
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: site.title, description: site.description, type: 'website', locale: 'en' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#E2F0F3', width: 'device-width', initialScale: 1 }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    // "off" shows still pictures, for browsers without JavaScript or WebGL. The
    // script clears it before the first paint, and Dots turns it on or back off.
    <html lang="en" className={`${display.variable} ${script.variable} ${text.variable}`} data-dots="off" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.dots='wait'" }} />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Smooth />
        <Dots />
        <Top />
        <div id="content">{children}</div>
        <Dock />
        <Tips />
      </body>
    </html>
  )
}
