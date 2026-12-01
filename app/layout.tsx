import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'World Pages — Independent builders, everywhere', template: '%s | World Pages' },
  description: 'Discover independent products and the people building them around the world.',
  openGraph: { siteName: 'World Pages', type: 'website', title: 'World Pages — Independent builders, everywhere', description: 'Discover independent products and the people building them around the world.' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#f8f7f2', userScalable: true }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
