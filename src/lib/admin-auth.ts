import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { ADMIN_COOKIE, isValidSessionToken } from './admin-session'

export type AdminCheck =
  | { ok: true }
  | { ok: false; response: NextResponse }

// Every /api/admin route calls this: is the admin login cookie present and genuine?
export async function checkAdmin(): Promise<AdminCheck> {
  const cookieStore = await cookies()
  if (!(await isValidSessionToken(cookieStore.get(ADMIN_COOKIE)?.value))) {
    return { ok: false, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }
  return { ok: true }
}
