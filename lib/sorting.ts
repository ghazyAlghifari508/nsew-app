// NSEW Phase 2 Frontend — Sorting Module (`/lib/sorting.ts`)
//
// Pure, deterministic, NON-MUTATING ordering/selection helpers that power the
// Dashboard, Book detail, and Notifications pages. They form the basis of
// Correctness Properties 16, 17, 18, and 19.
//
// Conventions (apply to every function in this module):
// - Inputs are never mutated. Each function clones the input array (spread)
//   before calling `Array.prototype.sort`, which sorts in place.
// - Ordering is by ISO-8601 timestamp parsed to epoch milliseconds, so the
//   comparison is chronological rather than lexicographic.
// - "Descending" means newest first: a strictly later timestamp always sorts
//   before an earlier one. Equal timestamps keep their original relative order
//   (JS `sort` is stable as of ES2019), so the order is fully deterministic.
// - Bounded selections (`recentPublicLogs`, `logsByLatestComment`) never return
//   more than `limit` items; a negative `limit` is clamped to 0.
// - No `any` is used anywhere (Requirement 1.8).

import type {
  Announcement,
  BookNote,
  Comment,
  Log,
  Notification,
} from "@/types";

/** Parse an ISO-8601 timestamp to epoch milliseconds for chronological compare. */
function toTime(iso: string): number {
  return new Date(iso).getTime();
}

/** Comparator: most recent `created_at` first (descending by posting time). */
function byCreatedAtDesc(
  a: { created_at: string },
  b: { created_at: string }
): number {
  return toTime(b.created_at) - toTime(a.created_at);
}

/** Clamp a requested selection size to a non-negative integer bound. */
function boundedLimit(limit: number): number {
  return Math.max(0, limit);
}

/**
 * Order announcements with pinned (is_pinned === true) entries before unpinned
 * entries, and within each group by descending creation date (R6.2).
 *
 * Date field used: `created_at`.
 * Non-mutating: operates on a clone of `a`.
 */
export function sortAnnouncements(a: Announcement[]): Announcement[] {
  return [...a].sort((x, y) => {
    if (x.is_pinned !== y.is_pinned) {
      // Pinned (true) must come first.
      return x.is_pinned ? -1 : 1;
    }
    return byCreatedAtDesc(x, y);
  });
}

/**
 * Select at most `limit` (default 5) PUBLIC logs authored by members OTHER than
 * `currentUserId`, ordered by descending posting date (R6.5).
 *
 * Date field used: `created_at` (the log's posting timestamp). `log_date` is the
 * date the entry is *about* (graph X axis / date-range filter), whereas R6.5's
 * "posting date" is when the log was posted, i.e. `created_at`.
 * Non-mutating: filters/sorts a clone of `logs`.
 */
export function recentPublicLogs(
  logs: Log[],
  currentUserId: string,
  limit = 5
): Log[] {
  return logs
    .filter(
      (log) => log.visibility === "public" && log.user_id !== currentUserId
    )
    .sort(byCreatedAtDesc)
    .slice(0, boundedLimit(limit));
}

/**
 * Select at most `limit` (default 5) logs ordered by the timestamp of their MOST
 * RECENT comment, descending — the Dashboard "active discussions" list (R6.6).
 *
 * Logs with no comments are excluded ("active discussions" require activity).
 * Date field used: each comment's `created_at`; a log's sort key is the maximum
 * `created_at` among its comments.
 * Non-mutating: builds new structures; never sorts the input arrays in place.
 */
export function logsByLatestComment(
  logs: Log[],
  comments: Comment[],
  limit = 5
): Log[] {
  // Map each log id to the epoch ms of its most recent comment.
  const latestCommentTime = new Map<string, number>();
  for (const comment of comments) {
    const time = toTime(comment.created_at);
    const current = latestCommentTime.get(comment.log_id);
    if (current === undefined || time > current) {
      latestCommentTime.set(comment.log_id, time);
    }
  }

  return logs
    .filter((log) => latestCommentTime.has(log.id))
    .sort((x, y) => {
      // Both keys are present because of the filter above.
      const xTime = latestCommentTime.get(x.id) ?? 0;
      const yTime = latestCommentTime.get(y.id) ?? 0;
      return yTime - xTime;
    })
    .slice(0, boundedLimit(limit));
}

/**
 * Order book notes by descending creation date — most recent note first (R14.2).
 *
 * Date field used: `created_at`.
 * Non-mutating: operates on a clone of `notes`.
 */
export function sortNotesByDateDesc(notes: BookNote[]): BookNote[] {
  return [...notes].sort(byCreatedAtDesc);
}

/**
 * Order notifications from most recent to oldest by creation date (R16.1).
 *
 * Date field used: `created_at`.
 * Non-mutating: operates on a clone of `n`.
 */
export function sortNotificationsDesc(n: Notification[]): Notification[] {
  return [...n].sort(byCreatedAtDesc);
}
