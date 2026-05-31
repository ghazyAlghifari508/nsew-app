"use client";

// NSEW Phase 2 Frontend — Dashboard content island (`/dashboard`, task 14.1)
//
// The data-driven, role-dependent client island composed by the Dashboard
// Server Component. It is a Client Component because it reads the in-session
// store / Active_Role (`useStore`, `useSession`, `useSortedAnnouncements`) and
// dispatches store mutations for the announcement pin / take-down controls.
//
// Requirement 6 coverage (PRD 4.7):
//   • R6.1  — greeting by display name, falling back to username via
//             `greetingName(currentUser)`.
//   • R6.2  — announcements ordered pinned-first then created_at desc via
//             `useSortedAnnouncements()` (which delegates to `sortAnnouncements`).
//   • R6.3  — pin / take-down controls shown only when
//             `canManageAnnouncements(activeRole)` AND not loading AND not empty.
//   • R6.4  — intermediate_member / member / read_only see announcements without
//             controls (same gate; the predicate excludes them).
//   • R6.5  — at most 5 PUBLIC logs by OTHER users, posting-date desc, via
//             `recentPublicLogs(logs, currentUser.id, 5)`.
//   • R6.6  — at most 5 logs by most-recent-comment desc via
//             `logsByLatestComment(logs, comments, 5)`.
//   • R6.7  — take-down opens a `ConfirmationDialog` before removing.
//   • R6.8  — confirming dispatches `DELETE_ANNOUNCEMENT` (removes from store).
//   • R6.9  — cancelling / dismissing retains the announcement (no dispatch).
//   • R6.10 — a brief seed-hydration loading phase shows the Loading_Skeleton and
//             hides the pin / take-down controls (design.md "Rendering Strategy").
//   • R6.11 — per-section Empty_States; controls hidden while empty.
//
// LAYOUT (Anti AI Slop, R21.4): an EDITORIAL TWO-REGION layout — a primary feed
// column (announcements + recent public logs) beside a narrower aside (active
// discussions) — NOT a generic 3-column card grid and NOT a SaaS hero. Icons are
// lucide-react only (no emoji); elevation stays flat/medium (no shadow-xl/2xl).
//
// No `any` is used (Requirement 1.8).

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Globe,
  Megaphone,
  MessagesSquare,
  Pin,
  PinOff,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import type { Announcement, Log, LogType, User } from "@/types";
import { greetingName, authorLabel } from "@/lib/derivations";
import { canManageAnnouncements } from "@/lib/permissions";
import { recentPublicLogs, logsByLatestComment } from "@/lib/sorting";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";
import { useSortedAnnouncements } from "@/lib/store/selectors";

import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/**
 * Duration (ms) of the simulated seed-hydration loading phase. The store is
 * seeded synchronously on mount, but per design.md the dashboard shows a brief
 * Loading_Skeleton so the loading state is demonstrable (R6.10).
 */
const HYDRATION_DELAY_MS = 450;

/** Human-facing labels for each Log_Type (badge text). */
const LOG_TYPE_LABELS: Record<LogType, string> = {
  experience: "Experience",
  insight: "Insight",
  knowledge: "Knowledge",
  question: "Question",
};

/**
 * Format an ISO-8601 timestamp to a stable, locale-independent date label
 * (e.g. "Dec 1, 2025"). Pinned to "en-US" + UTC so server and client render
 * identically (no hydration mismatch).
 */
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return dateFormatter.format(parsed);
}

/** A small section heading with a single lucide icon (no emoji). */
function SectionHeading({
  icon: Icon,
  title,
}: {
  icon: LucideIcon;
  title: string;
}) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
    </div>
  );
}

/**
 * A single announcement row. The pin / take-down controls are rendered ONLY
 * when `canManage` is true (R6.3); the take-down control opens the shared
 * `ConfirmationDialog` via `onRequestTakeDown` (R6.7).
 */
function AnnouncementItem({
  announcement,
  author,
  canManage,
  onTogglePin,
  onRequestTakeDown,
}: {
  announcement: Announcement;
  author: User | undefined;
  canManage: boolean;
  onTogglePin: (id: string) => void;
  onRequestTakeDown: (announcement: Announcement) => void;
}) {
  const authorName = author === undefined ? "Unknown" : greetingName(author);

  return (
    <article className="flex flex-col gap-2 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {announcement.is_pinned ? (
            <Badge variant="secondary" className="gap-1">
              <Pin className="h-3 w-3" aria-hidden />
              Pinned
            </Badge>
          ) : null}
          <span className="text-xs text-muted-foreground">
            {authorName} · {formatDate(announcement.created_at)}
          </span>
        </div>

        {canManage ? (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onTogglePin(announcement.id)}
              aria-label={
                announcement.is_pinned
                  ? "Unpin announcement"
                  : "Pin announcement"
              }
            >
              {announcement.is_pinned ? (
                <PinOff className="h-4 w-4" aria-hidden />
              ) : (
                <Pin className="h-4 w-4" aria-hidden />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onRequestTakeDown(announcement)}
              aria-label="Take down announcement"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>

      <p className="text-sm leading-relaxed text-foreground">
        {announcement.content}
      </p>
    </article>
  );
}

/**
 * A compact log row used by both "Recent public logs" and "Active discussions".
 * The whole row links to the Log_Detail_Page (`/logs/[id]`) via `next/link`
 * (R6.5, R6.6).
 */
function LogRow({ log, author }: { log: Log; author: User | undefined }) {
  return (
    <li>
      <Link
        href={`/logs/${log.id}`}
        className="flex flex-col gap-1.5 rounded-lg border p-3 transition-colors hover:bg-accent"
      >
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline">{LOG_TYPE_LABELS[log.log_type]}</Badge>
          <span className="text-xs text-muted-foreground">
            {formatDate(log.created_at)}
          </span>
        </div>
        <p className="line-clamp-2 text-sm text-foreground">
          {log.description}
        </p>
        <span className="text-xs text-muted-foreground">
          {authorLabel(log, author)}
        </span>
      </Link>
    </li>
  );
}

export function DashboardContent() {
  const { state, dispatch } = useStore();
  const { currentUser, activeRole } = useSession();

  const announcements = useSortedAnnouncements();

  // Brief, simulated seed-hydration loading phase so the Loading_Skeleton is
  // demonstrable and the pin / take-down controls stay hidden meanwhile
  // (R6.10, design.md "Rendering Strategy").
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), HYDRATION_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // The announcement currently queued for take-down confirmation (R6.7). `null`
  // means the dialog is closed.
  const [pendingTakeDown, setPendingTakeDown] = useState<Announcement | null>(
    null,
  );

  // Index users by id for O(1) author lookups in the lists.
  const usersById = useMemo<Map<string, User>>(() => {
    const map = new Map<string, User>();
    for (const user of state.users) {
      map.set(user.id, user);
    }
    return map;
  }, [state.users]);

  const currentUserId = currentUser?.id ?? null;

  // R6.5 — at most 5 PUBLIC logs by OTHER users, posting-date desc.
  const recentPublic = useMemo<Log[]>(() => {
    if (currentUserId === null) {
      return [];
    }
    return recentPublicLogs(state.logs, currentUserId, 5);
  }, [state.logs, currentUserId]);

  // R6.6 — at most 5 logs ordered by most-recent comment desc.
  const activeDiscussions = useMemo<Log[]>(
    () => logsByLatestComment(state.logs, state.comments, 5),
    [state.logs, state.comments],
  );

  if (currentUser === null || activeRole === null) {
    // The (app) layout guards the signed-out case; render nothing here.
    return null;
  }

  // R6.3 / R6.4 / R6.10 / R6.11: controls appear only for an announcement-
  // managing role, only when NOT loading, and only when announcements exist.
  const showAnnouncementControls =
    canManageAnnouncements(activeRole) &&
    !isLoading &&
    announcements.length > 0;

  async function handleTogglePin(announcementId: string) {
    // Find current pin state for the toggle
    const announcement = announcements.find((a) => a.id === announcementId);
    const newPinned = announcement ? !announcement.is_pinned : true;

    // Optimistic update
    dispatch({ type: "TOGGLE_PIN_ANNOUNCEMENT", announcementId });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { togglePinAnnouncement } = await import("@/app/actions/announcements");
        await togglePinAnnouncement(announcementId, newPinned);
      } catch (err) {
        console.error("Failed to persist pin toggle:", err);
      }
    }
  }

  // R6.8 — confirm removes from the in-session store.
  async function handleConfirmTakeDown() {
    if (pendingTakeDown === null) {
      return;
    }

    // Optimistic update
    dispatch({
      type: "DELETE_ANNOUNCEMENT",
      announcementId: pendingTakeDown.id,
    });

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { deleteAnnouncement } = await import("@/app/actions/announcements");
        await deleteAnnouncement(pendingTakeDown.id);
      } catch (err) {
        console.error("Failed to persist announcement deletion:", err);
      }
    }

    setPendingTakeDown(null);
  }

  // R6.9 — cancel / dismiss retains the announcement (no dispatch).
  function handleCancelTakeDown() {
    setPendingTakeDown(null);
  }

  return (
    <div className="w-full max-w-6xl">
      {/* R6.1 — greeting by display name, fallback to username. */}
      <PageHeader
        title={`Welcome back, ${greetingName(currentUser)}`}
        description="Your announcements, recent public logs, and active discussions."
      />

      {/* Editorial two-region layout (R21.4): primary feed + aside. */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* ---------- Primary feed ---------- */}
        <div className="space-y-8">
          {/* Announcements (R6.2, R6.3, R6.4, R6.7–6.11) */}
          <section aria-labelledby="announcements-heading">
            <div id="announcements-heading">
              <SectionHeading icon={Megaphone} title="Announcements" />
            </div>

            {isLoading ? (
              <LoadingSkeleton variant="cards" rows={2} />
            ) : announcements.length === 0 ? (
              <EmptyState
                title="No announcements"
                message="There are no announcements right now. Check back later."
                icon={Megaphone}
              />
            ) : (
              <div className="space-y-3">
                {announcements.map((announcement) => (
                  <AnnouncementItem
                    key={announcement.id}
                    announcement={announcement}
                    author={usersById.get(announcement.author_id)}
                    canManage={showAnnouncementControls}
                    onTogglePin={handleTogglePin}
                    onRequestTakeDown={setPendingTakeDown}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Recent public logs (R6.5) */}
          <section aria-labelledby="recent-public-heading">
            <div id="recent-public-heading">
              <SectionHeading icon={Globe} title="Recent public logs" />
            </div>

            {isLoading ? (
              <LoadingSkeleton variant="list" rows={3} />
            ) : recentPublic.length === 0 ? (
              <EmptyState
                title="No recent public logs"
                message="When other members post public logs, they'll appear here."
                icon={Globe}
              />
            ) : (
              <ul className="space-y-3">
                {recentPublic.map((log) => (
                  <LogRow
                    key={log.id}
                    log={log}
                    author={usersById.get(log.user_id)}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* ---------- Aside ---------- */}
        <aside aria-labelledby="active-discussions-heading">
          <div id="active-discussions-heading">
            <SectionHeading icon={MessagesSquare} title="Active discussions" />
          </div>

          {isLoading ? (
            <LoadingSkeleton variant="list" rows={3} />
          ) : activeDiscussions.length === 0 ? (
            <EmptyState
              title="No active discussions"
              message="Logs with recent comments will show up here."
              icon={MessagesSquare}
            />
          ) : (
            <ul className="space-y-3">
              {activeDiscussions.map((log) => (
                <LogRow
                  key={log.id}
                  log={log}
                  author={usersById.get(log.user_id)}
                />
              ))}
            </ul>
          )}
        </aside>
      </div>

      {/* Take-down confirmation gate (R6.7–6.9). Mounted once; opened by
          queuing a pending announcement. */}
      <ConfirmationDialog
        open={pendingTakeDown !== null}
        onOpenChange={(open) => {
          if (!open) {
            // Routed through here on cancel/dismiss; confirm clears it itself.
            setPendingTakeDown(null);
          }
        }}
        title="Take down announcement?"
        description="This removes the announcement for the rest of this session. This action cannot be undone."
        confirmLabel="Take down"
        cancelLabel="Keep"
        onConfirm={handleConfirmTakeDown}
        onCancel={handleCancelTakeDown}
      />
    </div>
  );
}
