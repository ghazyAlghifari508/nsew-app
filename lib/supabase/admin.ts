// NSEW Phase 2 — Supabase admin (service role) client
//
// Used ONLY in server-side contexts (API routes, Server Actions) for operations
// that require elevated privileges (bypassing RLS). Examples: creating users,
// admin-only data operations.
//
// NEVER import this in Client Components or expose the service role key to the
// browser. The SUPABASE_SERVICE_ROLE_KEY env var is server-only (no NEXT_PUBLIC_ prefix).

import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.",
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
