import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_COOKIE, isValidSessionToken } from '@/lib/admin-session'

// Admin pages: anyone without a valid admin login cookie is sent to the login page.
// (Every /api/admin route also checks this again on its own.)
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (!pathname.startsWith('/admin') || pathname.startsWith('/admin/login')) {
    return NextResponse.next()
  }
  if (!(await isValidSessionToken(request.cookies.get(ADMIN_COOKIE)?.value))) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
