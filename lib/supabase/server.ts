// NSEW Phase 2 — Supabase server client
//
// Used in Server Components, Server Actions, and Route Handlers. Creates a
// client that can read/write cookies for session management via @supabase/ssr.
//
// IMPORTANT: This must only be called in server-side contexts (Server Components,
// API routes, middleware). Never import in "use client" files.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function createServerSupabaseClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // The `setAll` method is called from a Server Component where
            // cookies cannot be set. This is expected during the initial
            // server render and can be safely ignored — the middleware will
            // refresh the session cookie on the next request.
          }
        },
      },
    },
  );
}
