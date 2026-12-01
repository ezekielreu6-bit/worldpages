import { readFile, readdir, mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import sharp from 'sharp'
import { ProductSchema } from '../lib/schema'

const root = process.cwd()
const productsRoot = path.join(root, 'products')
const logosRoot = path.join(root, 'public', 'logos')
const maxHtmlBytes = 2_000_000
const maxIconBytes = 5_000_000
const timeoutMs = 10_000

function isPublicAddress(address: string): boolean {
  const normalized = address.toLowerCase()
  if (normalized.includes(':')) {
    if (normalized.startsWith('::ffff:')) return isPublicAddress(normalized.slice(7))
    return normalized !== '::1' && normalized !== '::' && !normalized.startsWith('fc') && !normalized.startsWith('fd') && !normalized.startsWith('fe80:') && !normalized.startsWith('ff') && !normalized.startsWith('2001:db8:')
  }
  const octets = normalized.split('.').map(Number)
  if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false
  const [a, b, c] = octets
  return a !== 0 && a !== 10 && a !== 127 && a < 224 && !(a === 100 && b >= 64 && b <= 127) && !(a === 169 && b === 254) && !(a === 172 && b >= 16 && b <= 31) && !(a === 192 && b === 0) && !(a === 192 && b === 168) && !(a === 198 && (b === 18 || b === 19 || b === 51 && c === 100)) && !(a === 203 && b === 0 && c === 113)
}

async function assertPublicUrl(value: string) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Only public HTTPS URLs are supported')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) throw new Error('Private hosts are not supported')
  if (isIP(host)) {
    if (!isPublicAddress(host)) throw new Error('Private IP addresses are not supported')
    return url
  }
  const addresses = await lookup(host, { all: true, verbatim: true })
  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) throw new Error('Private hosts are not supported')
  return url
}

async function safeFetch(value: string, accept: string, signal: AbortSignal = AbortSignal.timeout(timeoutMs)) {
  let url = value
  for (let redirect = 0; redirect <= 4; redirect++) {
    await assertPublicUrl(url)
    const response = await fetch(url, { redirect: 'manual', signal, headers: { accept, 'user-agent': 'WorldPagesLogoFetcher/1.0 (+https://github.com/world-pages/world-pages)' } })
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location')
      if (!location || redirect === 4) throw new Error('Redirect limit reached')
      url = new URL(location, url).toString()
      await response.body?.cancel()
      continue
    }
    if (!response.ok) throw new Error(`Remote server returned ${response.status}`)
    const length = Number(response.headers.get('content-length') || 0)
    if (length > (accept.includes('html') ? maxHtmlBytes : maxIconBytes)) throw new Error('Remote response is too large')
    return { response, url }
  }
  throw new Error('Redirect limit reached')
}

function attributes(tag: string) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((match) => [match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? '']))
}

function iconCandidates(html: string, pageUrl: string) {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag))
  const touch = links.find((link) => (link.rel || '').toLowerCase().split(/\s+/).includes('apple-touch-icon'))
  const icons = links.filter((link) => (link.rel || '').toLowerCase().split(/\s+/).some((rel) => rel === 'icon' || rel === 'shortcut'))
    .sort((a, b) => (Number.parseInt(b.sizes?.match(/(\d+)x\d+/i)?.[1] || '0', 10) || 0) - (Number.parseInt(a.sizes?.match(/(\d+)x\d+/i)?.[1] || '0', 10) || 0))
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag)).find((item) => item.property?.toLowerCase() === 'og:image' || item.name?.toLowerCase() === 'og:image')
  const raw = [touch?.href, ...icons.map((icon) => icon.href), '/favicon.ico', meta?.content].filter(Boolean)
  return [...new Set(raw.map((href) => new URL(href!, pageUrl).toString()))]
}

async function readBounded(response: Response, maxBytes: number) {
  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) { await reader.cancel(); throw new Error('Remote response is too large') }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}

async function findImage(productUrl: string) {
  const signal = AbortSignal.timeout(timeoutMs)
  const { response, url } = await safeFetch(productUrl, 'text/html,application/xhtml+xml', signal)
  const html = new TextDecoder().decode(await readBounded(response, maxHtmlBytes))
  for (const candidate of iconCandidates(html, url)) {
    try {
      const { response: imageResponse } = await safeFetch(candidate, 'image/*', signal)
      const contentType = imageResponse.headers.get('content-type') || ''
      if (!contentType.startsWith('image/')) {
        await imageResponse.body?.cancel()
        continue
      }
      const buffer = await readBounded(imageResponse, maxIconBytes)
      if (!buffer.length) continue
      return await sharp(buffer, { limitInputPixels: 20_000_000 }).resize(128, 128, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer()
    } catch (error) {
      console.warn(`[logo] Skipping icon candidate ${candidate}: ${error instanceof Error ? error.message : 'fetch failed'}`)
    }
  }
  throw new Error('No usable image found')
}

async function main() {
  let countryDirs: string[]
  try { countryDirs = await readdir(productsRoot) } catch { return }
  for (const country of countryDirs) {
    const countryPath = path.join(productsRoot, country)
    let files: string[]
    try { files = (await readdir(countryPath)).filter((file) => file.endsWith('.json')) } catch { continue }
    for (const file of files) {
      const productPath = path.join(countryPath, file)
      try {
        const product = ProductSchema.parse(JSON.parse(await readFile(productPath, 'utf8')))
        if (product.url === 'TODO') continue
        const outputDirectory = path.join(logosRoot, country)
        const slug = path.basename(file, '.json')
        const output = path.join(outputDirectory, `${slug}.png`)
        try { await access(output); continue } catch { /* no cached logo yet */ }
        await mkdir(outputDirectory, { recursive: true })
        try {
          const png = await findImage(product.url)
          await writeFile(output, png, { flag: 'wx' })
          console.info(`[logo] Cached ${country}/${path.basename(output)}`)
        } catch (error) {
          console.warn(`[logo] ${product.name}: ${error instanceof Error ? error.message : 'could not fetch logo'}`)
        }
      } catch (error) {
        console.warn(`[logo] Skipping invalid product ${country}/${file}: ${error instanceof Error ? error.message : 'invalid data'}`)
      }
    }
  }
}

main().catch((error) => { console.error(`[logo] Fetcher stopped safely: ${error instanceof Error ? error.message : 'unknown error'}`) })
