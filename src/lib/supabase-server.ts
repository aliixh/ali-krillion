import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';

// Server-only — never import this in browser/client components.
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error('Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local');
  }

  return createClient<Database>(url, key, {
    auth: { persistSession: false },
  });
}
