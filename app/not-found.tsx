import Link from 'next/link'

export default function NotFound() {
  return <main className="not-found"><p className="eyebrow">404 / UNCHARTED TERRITORY</p><h1>This page is<br /><em>off the map.</em></h1><p>That country isn&apos;t in the directory yet. Help make it the next place people can discover.</p><Link href="https://github.com/world-pages/world-pages/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Be the first to add it <span aria-hidden="true">↗</span></Link><Link className="not-found-home" href="/">← Back to all places</Link></main>
}
