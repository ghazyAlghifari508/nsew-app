// NSEW Phase 2 — Supabase browser client
//
// Used in Client Components ("use client") for auth operations and real-time
// subscriptions. NEVER import this in Server Components or API routes — use
// `./server.ts` instead.
//
// Returns null if Supabase env vars are not configured (development without DB).

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  return createBrowserClient(url, key);
}
