import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname !== '/') return NextResponse.next()
  const country = request.headers.get('x-vercel-ip-country')?.toLowerCase()
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-detected-country', country && /^[a-z]{2}$/.test(country) ? country : '')
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = { matcher: ['/'] }
