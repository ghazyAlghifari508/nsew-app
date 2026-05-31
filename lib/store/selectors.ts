"use client";

// NSEW Phase 2 Frontend — Store selectors (task 8.2)
//
// Thin, memoized selector HOOKS layered over `useStore` / `useSession`. They
// expose commonly-needed derived data so page components can read it directly
// from the store instead of prop-drilling beyond two levels (AGENTS.md
// "Hindari prop drilling lebih dari 2 level").
//
// Each selector is intentionally thin: it pulls slices off the store and
// delegates the actual logic to the PURE helpers in `/lib` (sorting.ts,
// derivations.ts) rather than reimplementing ordering/selection here. Every
// result is wrapped in `useMemo` keyed on the exact inputs it reads, so a
// selector only recomputes when its relevant slice changes. No `any` is used
// (Requirement 1.8).

import { useMemo } from "react";
import type { Announcement, Log, Notification } from "@/types";
import {
  isUnread,
  notificationsForUser,
} from "@/lib/derivations";
import { sortAnnouncements, sortNotificationsDesc } from "@/lib/sorting";
import { useSession, useStore } from "./AppStoreProvider";

/**
 * The signed-in user's own logs, in store order. Empty while signed out.
 * Backs the Logs_List_Page base list (R7.1) before any UI filter is applied.
 */
export function useCurrentUserLogs(): Log[] {
  const { state } = useStore();
  const { currentUser } = useSession();
  const { logs } = state;
  const userId = currentUser?.id ?? null;

  return useMemo<Log[]>(() => {
    if (userId === null) {
      return [];
    }
    return logs.filter((log) => log.user_id === userId);
  }, [logs, userId]);
}

/**
 * The signed-in user's notifications, newest-first (R16.1). Reuses the pure
 * `notificationsForUser` selection and `sortNotificationsDesc` ordering. Empty
 * while signed out.
 */
export function useCurrentUserNotifications(): Notification[] {
  const { state } = useStore();
  const { currentUser } = useSession();
  const { notifications } = state;
  const userId = currentUser?.id ?? null;

  return useMemo<Notification[]>(() => {
    if (userId === null) {
      return [];
    }
    return sortNotificationsDesc(notificationsForUser(notifications, userId));
  }, [notifications, userId]);
}

/**
 * Count of the signed-in user's unread notifications — convenient for a nav
 * badge / aggregate unread indicator (R16.3). Derived from
 * {@link useCurrentUserNotifications}.
 */
export function useUnreadNotificationCount(): number {
  const notifications = useCurrentUserNotifications();
  return useMemo<number>(
    () => notifications.filter(isUnread).length,
    [notifications],
  );
}

/**
 * All announcements ordered for display: pinned first, then by descending
 * creation date (R6.2). Reuses the pure `sortAnnouncements` helper.
 */
export function useSortedAnnouncements(): Announcement[] {
  const { state } = useStore();
  const { announcements } = state;

  return useMemo<Announcement[]>(
    () => sortAnnouncements(announcements),
    [announcements],
  );
}
