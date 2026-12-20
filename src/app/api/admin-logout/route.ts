import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE } from '@/lib/admin-session';

// Admin logout: deletes the login cookie and goes back to the login page.
export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL('/admin/login', req.url), 303);
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
