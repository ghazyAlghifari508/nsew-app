"use client";

// NSEW Phase 2 Frontend — AppStoreProvider
//
// The single client-side source of truth for the in-session store. Now
// integrated with Supabase Auth: when the AuthProvider reports a signed-in
// user (dbUser), this provider dispatches LOGIN to the store. When the user
// signs out, it dispatches LOGOUT.
//
// The mock data still seeds the initial state for entity collections (logs,
// books, etc.) — these will be replaced by real database queries in later
// phases. The session (currentUserId) is now driven by Supabase Auth.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import type { Role, User } from "@/types";
import type { AppAction, AppState } from "./actions";
import { appReducer, createInitialState } from "./reducer";
import { useAuth } from "@/lib/supabase/auth-provider";

/** The value carried by the store context: the state plus its dispatcher. */
export interface AppStoreContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export interface AppStoreProviderProps {
  children: ReactNode;
}

export function AppStoreProvider({ children }: AppStoreProviderProps) {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);
  const { dbUser } = useAuth();

  // Whether Supabase is configured. In mock mode (no Supabase), the login page
  // manages the store's currentUserId directly via LOGIN/LOGOUT dispatches, so
  // this auth-sync effect must NOT run — otherwise it would immediately log the
  // user out (dbUser is always null in mock mode).
  const isSupabaseConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  // Sync Supabase auth state with the store's currentUserId.
  // Only active when Supabase is configured (real mode).
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    if (dbUser && state.currentUserId !== dbUser.id) {
      dispatch({ type: "LOGIN", userId: dbUser.id });
    } else if (!dbUser && state.currentUserId !== null) {
      dispatch({ type: "LOGOUT" });
    }
  }, [isSupabaseConfigured, dbUser, state.currentUserId, state.users]);

  // Hydrate store from Supabase when user signs in
  const hydrateFromDb = useCallback(async () => {
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (!isConfigured || !dbUser) return;

    try {
      // Dynamic imports to avoid bundling server actions in the initial chunk
      const [
        { fetchLogs },
        { fetchUsers },
        { fetchBooks, fetchBookNotes, fetchTags, fetchBookTags },
        { fetchAnnouncements },
        { fetchNotifications },
      ] = await Promise.all([
        import("@/app/actions/logs"),
        import("@/app/actions/users"),
        import("@/app/actions/books"),
        import("@/app/actions/announcements"),
        import("@/app/actions/notifications"),
      ]);

      // Fetch all data in parallel
      const [logsRes, usersRes, booksRes, tagsRes, bookTagsRes, announcementsRes, notificationsRes] =
        await Promise.all([
          fetchLogs(),
          fetchUsers(),
          fetchBooks(),
          fetchTags(),
          fetchBookTags(),
          fetchAnnouncements(),
          fetchNotifications(),
        ]);

      // Also fetch book notes for all books (simplified — in production you'd
      // fetch per-book on demand)
      let allBookNotes: AppState["bookNotes"] = [];
      if (booksRes.data) {
        const noteResults = await Promise.all(
          booksRes.data.map((book) => fetchBookNotes(book.id)),
        );
        allBookNotes = noteResults.flatMap((r) => r.data ?? []);
      }

      // Hydrate the store with whatever succeeded
      const payload: Parameters<typeof dispatch>[0] & { type: "HYDRATE_FROM_DB" } = {
        type: "HYDRATE_FROM_DB",
        payload: {},
      };

      if (usersRes.data) payload.payload.users = usersRes.data;
      if (logsRes.data) payload.payload.logs = logsRes.data;
      if (booksRes.data) payload.payload.books = booksRes.data;
      if (allBookNotes.length > 0) payload.payload.bookNotes = allBookNotes;
      if (tagsRes.data) payload.payload.tags = tagsRes.data;
      if (bookTagsRes.data) payload.payload.bookTags = bookTagsRes.data;
      if (announcementsRes.data) payload.payload.announcements = announcementsRes.data;
      if (notificationsRes.data) payload.payload.notifications = notificationsRes.data;

      // Only dispatch if we got at least some data
      if (Object.keys(payload.payload).length > 0) {
        dispatch(payload);
      }
    } catch (err) {
      // Silently fall back to mock data on any error
      console.error("Failed to hydrate from database, using mock data:", err);
    }
  }, [dbUser]);

  // Trigger hydration when user signs in
  useEffect(() => {
    if (dbUser) {
      hydrateFromDb();
    }
  }, [dbUser, hydrateFromDb]);

  const value = useMemo<AppStoreContextValue>(
    () => ({ state, dispatch }),
    [state],
  );

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

/**
 * Access the raw store: `{ state, dispatch }`. Throws if used outside provider.
 */
export function useStore(): AppStoreContextValue {
  const context = useContext(AppStoreContext);
  if (context === null) {
    throw new Error("useStore must be used within an <AppStoreProvider>.");
  }
  return context;
}

/** The session view derived from the store + Supabase auth. */
export interface SessionView {
  currentUser: User | null;
  signedInRole: Role | null;
  activeRole: Role | null;
  isPreviewing: boolean;
}

/**
 * Derive the current session view. Now uses dbUser from AuthProvider as the
 * primary source for the current user (falling back to store lookup for
 * backward compatibility with mock data during the transition).
 */
export function useSession(): SessionView {
  const { state } = useStore();
  const { dbUser } = useAuth();
  const { users, currentUserId, previewRole } = state;

  return useMemo<SessionView>(() => {
    // Primary: use dbUser from Supabase auth if available
    let currentUser: User | null = dbUser ?? null;

    // Fallback: if no dbUser but store has a currentUserId (mock mode),
    // look up from the store's users array
    if (!currentUser && currentUserId !== null) {
      currentUser = users.find((u) => u.id === currentUserId) ?? null;
    }

    const signedInRole = currentUser?.role ?? null;
    const activeRole = previewRole ?? signedInRole;
    const isPreviewing = previewRole !== null && previewRole !== signedInRole;

    return { currentUser, signedInRole, activeRole, isPreviewing };
  }, [dbUser, users, currentUserId, previewRole]);
}
