"use client";

// NSEW Phase 2 — Supabase Auth Provider
//
// Manages the Supabase auth session and provides the authenticated user's
// database profile to the rest of the app. This provider sits ABOVE the
// AppStoreProvider in the component tree so the store can read the auth state.
//
// Responsibilities:
//   • Listen to Supabase auth state changes (onAuthStateChange)
//   • Fetch the user's profile from the `users` table after sign-in
//   • Expose { authUser, dbUser, isLoading, signOut } via context
//   • On sign-out, clear the profile
//
// The existing AppStoreProvider/useSession will be updated to read from this
// context instead of relying solely on the mock LOGIN dispatch.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@/types";

export interface AuthContextValue {
  /** The Supabase auth user (from auth.getUser), null if signed out. */
  authUser: SupabaseUser | null;
  /** The user's profile from the `users` table, null if not loaded or signed out. */
  dbUser: User | null;
  /** True while the initial session check is in progress. */
  isLoading: boolean;
  /** Sign out of Supabase and clear local state. */
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = useMemo(() => createClient(), []);

  // Fetch the user's profile from the `users` table
  const fetchProfile = useCallback(
    async (userId: string): Promise<User | null> => {
      if (!supabase) return null;

      const { data, error } = await supabase
        .from("users")
        .select("id, email, username, display_name, role, rank, created_at")
        .eq("id", userId)
        .single();

      if (error || !data) {
        console.error("Failed to fetch user profile:", error?.message);
        return null;
      }

      // Map database row to our User type
      return {
        id: data.id,
        email: data.email,
        username: data.username,
        display_name: data.display_name ?? undefined,
        role: data.role,
        rank: data.rank ?? null,
        created_at: data.created_at,
      } as User;
    },
    [supabase],
  );

  useEffect(() => {
    // If Supabase is not configured, skip auth and fall back to mock mode
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // Check initial session
    const initSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setAuthUser(user);
        const profile = await fetchProfile(user.id);
        setDbUser(profile);
      }
      setIsLoading(false);
    };

    initSession();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        setAuthUser(session.user);
        const profile = await fetchProfile(session.user.id);
        setDbUser(profile);
      } else if (event === "SIGNED_OUT") {
        setAuthUser(null);
        setDbUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, fetchProfile]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setDbUser(null);
  }, [supabase]);

  const value = useMemo<AuthContextValue>(
    () => ({ authUser, dbUser, isLoading, signOut }),
    [authUser, dbUser, isLoading, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Access the Supabase auth context. Returns a safe default when used outside
 * AuthProvider (e.g., during static generation) instead of throwing.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === null) {
    // Safe fallback for server-side rendering / static generation
    return {
      authUser: null,
      dbUser: null,
      isLoading: true,
      signOut: async () => {},
    };
  }
  return context;
}
