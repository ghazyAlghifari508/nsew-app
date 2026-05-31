// NSEW Phase 2 Frontend — Derivation Helpers
//
// Pure, deterministic, total functions that derive presentational/selection values
// from Core_Entities for several pages. Each function reads only its arguments
// (the one documented exception is `matchCredentials`, which intentionally reads
// the mock seed — see its doc comment), never mutates its inputs, and always
// returns a value for every input. No `any` is used; entity types come from
// `@/types` only.
//
// This module is the basis of Correctness Properties 21, 22, 23, 24, 20, and 11:
//  - Property 21 — Author label and greeting derivation (R6.1, R8.2)
//  - Property 22 — Logs-list visibility filter options (R7.3)
//  - Property 23 — Navigation active-state is exact and unique (R2.12)
//  - Property 24 — Login credential matching (R3.5, R3.6)
//  - Property 20 — Per-user notification selection and unread indicator (R16.1, R16.3)
//  - Property 11 — Graph node/log correspondence (R11.1, R11.2)

import type {
  Log,
  LogType,
  Notification,
  User,
  VisibilityOption,
} from "@/types";
import { credentials } from "@/lib/mock/credentials";
import { users } from "@/lib/mock/users";

// ---------------------------------------------------------------------------
// 1. Author-label / greeting derivation (R6.1, R8.2 — Property 21)
// ---------------------------------------------------------------------------

/**
 * Internal: the human-facing name for a user — `display_name` when present and
 * non-empty (ignoring surrounding whitespace), otherwise `username`. Shared by
 * `greetingName` and `authorLabel` so the "display name else username" fallback
 * is identical everywhere.
 */
function nameOf(user: User): string {
  const display = user.display_name;
  if (display !== undefined && display.trim().length > 0) {
    return display;
  }
  return user.username;
}

/**
 * The author attribution label for a log (R8.2).
 *
 * Returns `"Anonymous"` **if and only if** `log.is_anonymous` is true. Otherwise
 * returns the author's display name (falling back to the username when the
 * display name is absent or whitespace-only).
 *
 * `author` is typed `User | undefined` because a lookup by `log.user_id` can miss
 * (e.g. a removed user). To stay total, a non-anonymous log with an unknown author
 * yields `"Unknown"`. This branch is not exercised by Property 21 (which always
 * supplies the real author), but keeps the function safe for any input.
 */
export function authorLabel(log: Log, author: User | undefined): string {
  if (log.is_anonymous) {
    return "Anonymous";
  }
  if (author === undefined) {
    return "Unknown";
  }
  return nameOf(author);
}

/**
 * The dashboard greeting name for a user (R6.1): the user's `display_name` when
 * present and non-empty, otherwise the `username`.
 */
export function greetingName(user: User): string {
  return nameOf(user);
}

// ---------------------------------------------------------------------------
// 2. Logs-list visibility filter options (R7.3 — Property 22)
// ---------------------------------------------------------------------------

/**
 * Build the visibility filter option set for the Logs_List_Page (R7.3).
 *
 * Returns `["all", ...distinct visibilities present among `logs`]`, where the
 * distinct visibilities preserve first-seen order (the order in which each value
 * first appears while scanning `logs`). The result contains no duplicates and no
 * visibility value that is not actually present among the given logs. `"all"` is
 * always first.
 */
export function logsListVisibilityOptions(
  logs: Log[]
): (VisibilityOption | "all")[] {
  const seen = new Set<VisibilityOption>();
  const distinct: VisibilityOption[] = [];
  for (const log of logs) {
    if (!seen.has(log.visibility)) {
      seen.add(log.visibility);
      distinct.push(log.visibility);
    }
  }
  return ["all", ...distinct];
}

// ---------------------------------------------------------------------------
// 3. Login credential matching (R3.5, R3.6 — Property 24)
// ---------------------------------------------------------------------------

/**
 * Resolve a login attempt to a signed-in `User`, or `null` when no record matches
 * (R3.5, R3.6).
 *
 * The lookup matches a record in the mock `credentials` seed by **case-insensitive
 * email** and **exact password**, then returns the corresponding `User` from the
 * `users` seed (matched on the same case-insensitive email), or `null` if no such
 * credential/user exists.
 *
 * Case sensitivity (documented choice): email comparison is **case-insensitive**
 * and whitespace-trimmed, because email addresses are conventionally
 * case-insensitive and login should not fail on incidental casing/whitespace.
 * Password comparison is **exact** (no trimming, case-sensitive), because
 * passwords are opaque secrets where every character — including case — is
 * significant. (In this seed the password convention is `<username>-pw`.)
 *
 * Seed dependency (documented deviation): unlike the other helpers in this module,
 * `matchCredentials` imports the mock `credentials`/`users` seed directly rather
 * than taking them as arguments. This mirrors the real login flow, where the form
 * authenticates against the data store rather than a caller-supplied list, and
 * keeps the Login page's call site minimal. It remains pure and deterministic
 * because the seed is a static, immutable module.
 */
export function matchCredentials(email: string, password: string): User | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length === 0 || password.length === 0) {
    return null;
  }

  const credential = credentials.find(
    (c) => c.email.trim().toLowerCase() === normalizedEmail && c.password === password
  );
  if (credential === undefined) {
    return null;
  }

  const credentialEmail = credential.email.trim().toLowerCase();
  const user = users.find((u) => u.email.trim().toLowerCase() === credentialEmail);
  return user ?? null;
}

// ---------------------------------------------------------------------------
// 4. Navigation active-state predicate (R2.12 — Property 23)
// ---------------------------------------------------------------------------

/** Strip a single trailing slash, except for the root path `"/"`. */
function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }
  return path;
}

/**
 * Whether a navigation link is in the active state for the current route (R2.12).
 *
 * A link is active when the current path **equals** its href, or when the current
 * path is a **nested route** of the href (i.e. `currentPath` begins with
 * `linkHref + "/"`). Both inputs are normalized by removing a trailing slash so
 * `"/logs"` and `"/logs/"` are treated identically.
 *
 * Uniqueness (Property 23): the sidebar nav hrefs are the single-segment top-level
 * routes `/dashboard`, `/logs`, `/graph`, `/library`, `/members`, `/notifications`,
 * `/settings`, and `/admin`. No href in this set is a prefix of another (none is a
 * path-segment ancestor of another), so for any current route **at most one** link
 * satisfies the equality-or-nested-prefix rule. For a nested route such as
 * `/logs/new` only `/logs` matches (via the `linkHref + "/"` prefix), and for
 * `/admin/users` only `/admin` matches — `/admin/users` is not itself a nav link.
 * The nested-prefix check uses `linkHref + "/"` (not a bare `startsWith`) so that,
 * e.g., a hypothetical `/logs-archive` route would not activate the `/logs` link.
 */
export function isNavLinkActive(currentPath: string, linkHref: string): boolean {
  const path = normalizePath(currentPath);
  const href = normalizePath(linkHref);
  if (path === href) {
    return true;
  }
  return path.startsWith(href + "/");
}

// ---------------------------------------------------------------------------
// 5. Per-user notification selection + unread predicate (R16.1, R16.3 — Property 20)
// ---------------------------------------------------------------------------

/**
 * Select the notifications addressed to a given user (R16.1): exactly those whose
 * `user_id` equals `userId`, preserving input order. Returns a new array.
 */
export function notificationsForUser(
  notifications: Notification[],
  userId: string
): Notification[] {
  return notifications.filter((n) => n.user_id === userId);
}

/**
 * Unread indicator predicate for a single notification (R16.3): a notification is
 * unread **if and only if** its `is_read` flag is false.
 */
export function isUnread(n: Notification): boolean {
  return !n.is_read;
}

/**
 * Convenience predicate: whether any notification in the list is unread (R16.3).
 * Useful for a nav badge / aggregate indicator.
 */
export function hasUnread(notifications: Notification[]): boolean {
  return notifications.some(isUnread);
}

// ---------------------------------------------------------------------------
// 6. Graph node derivation (R11.1, R11.2 — Property 11)
// ---------------------------------------------------------------------------

/**
 * A single graph data point, in one-to-one correspondence with a log entry
 * (R11.2). Carries the log `id` (so a node click can navigate to `/logs/[id]`,
 * R11.3) plus the fields the Recharts visualization needs to position and style
 * the node: `log_type` (Y band / color), `log_date` (X axis), `visibility` (graph
 * visibility filter), and `user_id` (member selection filter).
 */
export interface GraphNode {
  id: string;
  log_type: LogType;
  log_date: string;
  visibility: VisibilityOption;
  user_id: string;
}

/**
 * Map logs to graph nodes (R11.1, R11.2 — Property 11): produces exactly one node
 * per input log, in input order, each carrying that log's `id`. The result is in
 * one-to-one correspondence with the input logs (same length, same order, ids
 * preserved), so with no filtering applied the node count equals the total log
 * count. Returns a new array of fresh node objects; inputs are not mutated.
 */
export function logsToGraphNodes(logs: Log[]): GraphNode[] {
  return logs.map((log) => ({
    id: log.id,
    log_type: log.log_type,
    log_date: log.log_date,
    visibility: log.visibility,
    user_id: log.user_id,
  }));
}
