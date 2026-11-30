import { createClient } from '@supabase/supabase-js';

// Anonymous (visitor) client used by public pages. It has NO session, so it can only see
// what Row Level Security allows the public to see: published courses, published
// testimonials, public settings, public materials and active batches.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      // Always fetch fresh data so admin changes show up on the website immediately.
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
  });
}
