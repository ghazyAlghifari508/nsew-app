"use client";

// NSEW Phase 2 Frontend — Notifications list island (task 21.1)
//
// The interactive `"use client"` island for the Notifications_Page
// (Requirement 16). `page.tsx` is a Server Component that composes this island;
// all client state (the in-session store read, the hydration gate, and the
// click-to-read dispatch) lives here.
//
// Behaviour mapped to Requirement 16:
//   • R16.1 — On load, render the CURRENT user's notifications NEWEST-FIRST.
//             Source: `useCurrentUserNotifications()`, which reuses the pure
//             `notificationsForUser` selection + `sortNotificationsDesc`
//             ordering — ordering/selection is NOT reimplemented here.
//   • R16.2 — Each item shows its TYPE (readable label + lucide icon), a
//             REFERENCE to the related entity (derived from the type +
//             `reference_id`), and its TIMESTAMP.
//   • R16.3 — A PERSISTENT unread indicator is rendered on every unread item
//             (`isUnread(n)` ⇔ `is_read === false`) and is absent on read items.
//   • R16.4 — Selecting an UNREAD item dispatches `MARK_NOTIFICATION_READ`; the
//             store update is synchronous so the selector recomputes and the
//             indicator disappears on the next render (well within 1s, no
//             reload). Selecting an already-read item is a NO-OP (no dispatch).
//   • R16.5 / R20.1 — A Loading_Skeleton mirrors the feed during the brief
//             client hydration phase.
//   • R16.6 / R20.3 — A friendly Empty_State is shown when the user has zero
//             notifications.
//   • R16.7 — Retrieval failure is handled by the route `error.tsx` boundary,
//             which leaves the previously committed store data unchanged.
//
// REFERENCE RENDERING (R16.2): a notification's `reference_id` points to a
// different entity depending on its `type`. We map each NotificationType to the
// KIND of entity it references — `log_submitted_for_review` → a log,
// `new_comment` / `mention` → a comment, `new_announcement` → an announcement —
// and render that kind word alongside the `reference_id` (e.g. "Log · log-008").
// This keeps the reference meaningful without dereferencing the entity, which
// is all R16.2 requires ("a reference to the related entity").
//
// LAYOUT (Anti AI Slop, R21): a single clean, list-forward feed of rows — NOT a
// generic 3-column card grid and NOT a SaaS hero. lucide icons only (no emoji);
// elevation stays flat (no shadow-xl/2xl); one consistent badge/indicator
// system. No `any` is used (R1.8).

import { useEffect, useState } from "react";
import {
  AtSign,
  Bell,
  ClipboardCheck,
  Megaphone,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";

import type { Notification, NotificationType } from "@/types";
import { isUnread } from "@/lib/derivations";
import { useCurrentUserNotifications } from "@/lib/store/selectors";
import { useStore } from "@/lib/store/AppStoreProvider";

import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

/**
 * Duration (ms) of the simulated seed-hydration loading phase. The store is
 * seeded synchronously on mount, but per design.md the page shows a brief
 * Loading_Skeleton so the loading state is demonstrable (R16.5).
 */
const HYDRATION_DELAY_MS = 450;

/** Presentation metadata for each NotificationType (R16.2). */
interface NotificationTypeMeta {
  /** Readable label for the notification type. */
  label: string;
  /** A single lucide icon representing the type (no emoji, R21.1/R21.2). */
  icon: LucideIcon;
  /** The kind of entity the `reference_id` points to, for the reference line. */
  referenceKind: string;
}

const NOTIFICATION_TYPE_META: Record<NotificationType, NotificationTypeMeta> = {
  log_submitted_for_review: {
    label: "Log submitted for review",
    icon: ClipboardCheck,
    referenceKind: "Log",
  },
  new_comment: {
    label: "New comment",
    icon: MessageSquare,
    referenceKind: "Comment",
  },
  mention: {
    label: "Mention",
    icon: AtSign,
    referenceKind: "Comment",
  },
  new_announcement: {
    label: "New announcement",
    icon: Megaphone,
    referenceKind: "Announcement",
  },
};

/**
 * Stable, locale-explicit date+time formatter for notification timestamps.
 * Pinned to "en-US" + UTC so server and client render identically (no
 * hydration mismatch). Only invoked after the hydration gate opens.
 */
const TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

function formatTimestamp(iso: string): string {
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? iso : TIMESTAMP_FORMATTER.format(time);
}

/**
 * A single notification row. It is a `<button>` so the whole item is
 * keyboard-accessible and clickable. Clicking an UNREAD item invokes
 * `onMarkRead`; for a READ item the handler is a no-op (R16.4). The persistent
 * unread indicator (a dot + a "New" label) renders only while `unread` is true
 * (R16.3).
 */
function NotificationRow({
  notification,
  onMarkRead,
}: {
  notification: Notification;
  onMarkRead: (id: string) => void;
}) {
  const unread = isUnread(notification);
  const meta = NOTIFICATION_TYPE_META[notification.type];
  const Icon = meta.icon;

  return (
    <li>
      <button
        type="button"
        onClick={() => onMarkRead(notification.id)}
        aria-label={`${meta.label}${unread ? " (unread)" : ""}, ${meta.referenceKind} ${notification.reference_id}, ${formatTimestamp(notification.created_at)}`}
        className={cn(
          "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          unread ? "bg-accent/40" : "bg-background",
        )}
      >
        {/* Type icon */}
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </span>

        {/* Body: type label, reference, timestamp */}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "truncate text-sm",
                unread
                  ? "font-semibold text-foreground"
                  : "font-medium text-foreground",
              )}
            >
              {meta.label}
            </span>
          </div>
          <span className="truncate text-xs text-muted-foreground">
            {meta.referenceKind} · {notification.reference_id}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatTimestamp(notification.created_at)}
          </span>
        </div>

        {/* Persistent unread indicator (R16.3): present iff unread. */}
        {unread ? (
          <span className="flex shrink-0 items-center gap-1.5 pt-0.5">
            <span
              className="h-2 w-2 rounded-full bg-primary"
              aria-hidden
            />
            <span className="text-xs font-medium text-primary">New</span>
          </span>
        ) : null}
      </button>
    </li>
  );
}

export function NotificationsList() {
  const { dispatch } = useStore();

  // The current user's notifications, newest-first (R16.1). Reuses the pure
  // selector — ordering/selection is not reimplemented here.
  const notifications = useCurrentUserNotifications();

  // Hydration gate (R16.5): the store is client-only, so we render a skeleton
  // on the server and the first client paint, then reveal the feed after mount.
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), HYDRATION_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // R16.4 — mark an UNREAD notification as read; an already-read item is a
  // no-op (no dispatch). The store update is synchronous, so the selector
  // recomputes and the unread indicator is removed on the next render.
  async function handleMarkRead(notificationId: string) {
    const target = notifications.find((n) => n.id === notificationId);
    if (target === undefined || !isUnread(target)) {
      return;
    }

    // Optimistic update
    dispatch({ type: "MARK_NOTIFICATION_READ", notificationId });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { markNotificationRead } = await import("@/app/actions/notifications");
        await markNotificationRead(notificationId);
      } catch (err) {
        console.error("Failed to persist notification read status:", err);
      }
    }
  }

  // During the brief hydration phase, mirror the feed with a skeleton (R16.5).
  if (isLoading) {
    return <LoadingSkeleton variant="list" rows={6} />;
  }

  // R16.6 / R20.3 — friendly empty state when the user has no notifications.
  if (notifications.length === 0) {
    return (
      <EmptyState
        icon={Bell}
        title="No notifications to show"
        message="You're all caught up. Reviews, comments, mentions, and announcements addressed to you will appear here."
      />
    );
  }

  return (
    <ul className="space-y-3">
      {notifications.map((notification) => (
        <NotificationRow
          key={notification.id}
          notification={notification}
          onMarkRead={handleMarkRead}
        />
      ))}
    </ul>
  );
}
