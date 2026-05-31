"use client";

// NSEW Phase 2 — Supabase Data Hook
//
// A generic hook that attempts to fetch data from Supabase via Server Actions,
// falling back to mock/store data when Supabase is not configured or the fetch
// fails. This provides a smooth transition path: pages work with mock data
// during development and real data when Supabase is connected.
//
// Usage pattern:
//   const { data, isLoading, error, refetch } = useSupabaseData(
//     () => fetchLogs({ userId: currentUser.id }),  // Server Action call
//     state.logs.filter(l => l.user_id === userId), // Fallback from store
//   );

import { useCallback, useEffect, useState } from "react";

interface UseSupabaseDataResult<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Hook that fetches data from a Server Action with fallback to provided default.
 *
 * @param fetcher - Async function that calls a Server Action returning { data, error }
 * @param fallback - Default/mock data to use while loading or if fetch fails
 * @param deps - Dependency array to trigger refetch (like useEffect deps)
 */
export function useSupabaseData<T>(
  fetcher: () => Promise<{ data: T | null; error: string | null }>,
  fallback: T,
  deps: React.DependencyList = [],
): UseSupabaseDataResult<T> {
  const [data, setData] = useState<T>(fallback);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isConfigured =
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const doFetch = useCallback(async () => {
    if (!isConfigured) {
      // No Supabase configured — use fallback (mock data)
      setData(fallback);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcher();
      if (result.error) {
        setError(result.error);
        setData(fallback); // Fallback on error
      } else if (result.data !== null) {
        setData(result.data);
      } else {
        setData(fallback);
      }
    } catch (err) {
      console.error("useSupabaseData fetch error:", err);
      setError("Failed to fetch data");
      setData(fallback);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConfigured, ...deps]);

  useEffect(() => {
    doFetch();
  }, [doFetch]);

  return { data, isLoading, error, refetch: doFetch };
}

/**
 * Simpler version for mutations — calls a Server Action and returns the result.
 * Falls back to executing a local callback when Supabase is not configured.
 */
export async function callServerAction<T>(
  action: () => Promise<{ data?: T | null; error: string | null }>,
  localFallback?: () => void,
): Promise<{ success: boolean; data?: T | null; error: string | null }> {
  const isConfigured =
    typeof window !== "undefined" &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!isConfigured) {
    // Execute local fallback (mock mode)
    localFallback?.();
    return { success: true, error: null };
  }

  try {
    const result = await action();
    if (result.error) {
      return { success: false, data: result.data, error: result.error };
    }
    return { success: true, data: result.data, error: null };
  } catch (err) {
    console.error("callServerAction error:", err);
    return { success: false, error: "An unexpected error occurred" };
  }
}
