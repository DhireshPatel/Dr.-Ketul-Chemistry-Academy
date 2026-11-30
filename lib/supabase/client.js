import { createBrowserClient } from '@supabase/ssr';

// Browser client (uses the logged-in admin's session; every request is still limited by RLS).
// Always call createClient() inside event handlers / effects, never at module level.
let client;

export function createClient() {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }
  return client;
}
