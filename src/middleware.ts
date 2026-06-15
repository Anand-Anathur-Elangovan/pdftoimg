import { type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

const PROTECTED = ['/dashboard', '/credits', '/settings', '/admin']
const AUTH_PAGES = ['/login', '/signup']
const AI_ROUTES = ['/api/ai/']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/webhooks/stripe') ||
    pathname.match(/\.(ico|png|jpg|svg|woff2)$/)
  ) {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request: { headers: request.headers } })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) return response

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) => {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value)
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const { data: { user } } = await supabase.auth.getUser()

  if (user && AUTH_PAGES.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (PROTECTED.some((p) => pathname.startsWith(p)) && !user) {
    const url = new URL('/login', request.url)
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith('/admin') && user) {
    const { data: profile } = await supabase.from('profiles').select('is_god_mode').eq('id', user.id).single()
    if (!profile?.is_god_mode) return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  if (AI_ROUTES.some((p) => pathname.startsWith(p)) && user) {
    const minCredits = parseFloat(process.env.NEXT_PUBLIC_MIN_CREDITS ?? '0.1')
    const { data: credits } = await supabase.from('ai_credits').select('balance').eq('user_id', user.id).single()
    const { data: profile } = await supabase.from('profiles').select('is_god_mode').eq('id', user.id).single()
    if (!profile?.is_god_mode && (credits?.balance ?? 0) < minCredits) {
      return NextResponse.redirect(new URL('/credits?low=1', request.url))
    }
  }

  if (user) {
    response.headers.set('x-user-id', user.id)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
