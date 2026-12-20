// Password-based admin login (no Supabase Auth).
// After the right password is typed, the browser gets a cookie "expiry.signature".
// The signature is an HMAC made with the admin password itself, so nobody can fake one,
// and changing the password on Vercel logs every old session out.
// Uses Web Crypto so it works in both middleware and API routes.

export const ADMIN_COOKIE = 'stanillion_admin';
export const SESSION_DAYS = 30;

export function adminPassword(): string {
  return (process.env.ADMIN_PASSWORD ?? process.env.ADMIN_RESET_PASSWORD ?? '').trim();
}

function toBase64Url(bytes: ArrayBuffer): string {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  return toBase64Url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('stanillion-admin:' + message)));
}

// Compares two strings without leaking how many characters matched.
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function makeSessionToken(): Promise<string> {
  const exp = String(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  return `${exp}.${await sign(exp, adminPassword())}`;
}

export async function isValidSessionToken(token: string | undefined): Promise<boolean> {
  const secret = adminPassword();
  if (!token || !secret) return false; // no password set = admin is locked
  const [exp, sig] = token.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await sign(exp, secret));
}
