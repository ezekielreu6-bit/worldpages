import Link from 'next/link'
import type { Country } from '@/lib/schema'
import { CountrySwitcher } from './CountrySwitcher'

export function SiteHeader({ countries, currentCode }: { countries: Country[]; currentCode?: string }) {
  return <header className="site-header"><Link href="/" className="wordmark" aria-label="World Pages home"><span className="wordmark-symbol" aria-hidden="true">W<span>.</span></span><span>WORLD<br />PAGES</span></Link><nav aria-label="Main navigation"><Link href="/">Discover</Link><a href="https://github.com/world-pages/world-pages/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Add a place <span aria-hidden="true">↗</span></a></nav><CountrySwitcher countries={countries} currentCode={currentCode} /></header>
}
