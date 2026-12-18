import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  if (path === '/auth/callback') return NextResponse.next()
  if (path === '/admin/login') return NextResponse.next()
  if (!path.startsWith('/admin')) return NextResponse.next()

  // Quick cookie check before hitting Supabase network
  const projectRef = process.env.NEXT_PUBLIC_SUPABASE_URL?.split('//')[1]?.split('.')[0]
  const hasSession = projectRef
    ? (request.cookies.has(`sb-${projectRef}-auth-token`) ||
       request.cookies.has(`sb-${projectRef}-auth-token.0`))
    : false

  if (!hasSession) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  // Full session + email check via Supabase SSR
  let response = NextResponse.next({ request })
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() { return request.cookies.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            response = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            )
          },
        },
      }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.redirect(new URL('/admin/login', request.url))
    const adminEmails = (process.env.ADMIN_EMAILS ?? '').split(',').map(e => e.trim())
    if (!adminEmails.includes(user.email ?? '')) {
      return NextResponse.redirect(new URL('/admin/login?error=not_admin', request.url))
    }
  } catch {
    // Fall through — cookie check already passed, API routes will re-verify
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/auth/callback'],
}
