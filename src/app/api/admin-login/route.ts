import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, SESSION_DAYS, adminPassword, makeSessionToken, safeEqual } from '@/lib/admin-session';

// Admin login: checks the password (stored only in Vercel env vars) and sets the login cookie.
export async function POST(req: NextRequest) {
  const { password } = await req.json().catch(() => ({})) as { password?: string };
  const real = adminPassword();

  if (!real || !safeEqual(String(password ?? '').trim(), real)) {
    await new Promise(r => setTimeout(r, 1500)); // slow down password guessing
    return NextResponse.json({ error: real ? 'Wrong password' : 'Admin password is not set on the server' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await makeSessionToken(), {
    httpOnly: true, // page scripts can't read it
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return res;
}
