import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'HeadHunt — On-Device SEO Hunter',
  description: 'Paste a URL, get a full SEO health audit in seconds — computed entirely on your phone.',
  generator: 'PeachX Technologies',
  metadataBase: new URL('https://headhunt.app'),
  openGraph: {
    title: 'HeadHunt — On-Device SEO Hunter',
    description: 'A private, 100-point SEO audit that runs entirely on your phone.',
    url: 'https://headhunt.app',
    siteName: 'HeadHunt',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'HeadHunt — On-Device SEO Hunter',
    description: 'A private, 100-point SEO audit that runs entirely on your phone.',
  },
  icons: { icon: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon-QQlcC78vEPnG1KTVguKcsHpnZT8FwD.png' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#FBFBF3',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body>{children}</body></html>
}
