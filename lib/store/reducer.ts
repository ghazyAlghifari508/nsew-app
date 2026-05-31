// NSEW Phase 2 Frontend — In-session store reducer
//
// A single PURE reducer over `AppState` / `AppAction`. No React, no side
// effects, no `any` (Requirement 1.8). This module is the basis for the
// correctness properties 3, 4, 12, 13, 14, 15, and 28.
//
// PURITY CONTRACT (design.md → Error Handling "Reducer guarantees"):
//   • Every action returns a NEW state object; no in-place mutation of the
//     input state or its arrays/objects. Cloning is done via spread/map/filter.
//   • Append actions add exactly the new entity and preserve all others (P12).
//   • Targeted-remove actions remove exactly the target, preserve all others (P13).
//   • Targeted-field updates change exactly one field of exactly the target
//     entity, preserving every other entity and field (P14).
//   • `SET_EMAIL_OPT_OUT` is a faithful, idempotent setter (P15).
//   • The action union is exhaustive; an `assertNever` guard makes any future
//     unhandled variant a compile-time error while keeping the reducer total.
//
// READ-ONLY NO-OP (R5.3, R5.6, Property 3):
//   The active role is derived inside the reducer as
//     activeRole = previewRole ?? (role of the signed-in user)
//   When the active role is `read_only` (i.e. `canInteract` is false), EVERY
//   mutating action is a no-op and returns the input state unchanged. Property 3
//   explicitly covers "no log added, no comment added, no note/announcement
//   removed, no rank/role/preference changed", so the gate applies to ALL of:
//     ADD_LOG, ADD_COMMENT, MARK_NOTIFICATION_READ, DELETE_ANNOUNCEMENT,
//     TOGGLE_PIN_ANNOUNCEMENT, DELETE_NOTE, CHANGE_USER_RANK, SUSPEND_USER,
//     SET_EMAIL_OPT_OUT.
//   The four SESSION actions (LOGIN, LOGOUT, SET_PREVIEW_ROLE,
//   CLEAR_PREVIEW_ROLE) are NEVER gated — an admin must always be able to enter
//   or leave a `read_only` preview, and sign-in/out must always work.
//   When the active role is `null` (signed out) the gate does not trigger:
//   "signed out" is not the `read_only` role, and mutating actions are not
//   reachable from the signed-out UI. This keeps the reducer aligned with
//   Property 3, which gates specifically on the `read_only` active role.

import { canInteract } from "@/lib/permissions";
import {
  announcements as seedAnnouncements,
  bookNotes as seedBookNotes,
  bookTags as seedBookTags,
  books as seedBooks,
  comments as seedComments,
  logTags as seedLogTags,
  logs as seedLogs,
  notifications as seedNotifications,
  tags as seedTags,
  users as seedUsers,
} from "@/lib/mock";
import type { Role } from "@/types";
import type { AppAction, AppState } from "./actions";

/**
 * Build a fresh `AppState` seeded from the static `/lib/mock` modules. A new
 * object (with cloned arrays) is returned on every call so callers — including
 * `error.tsx` retry / remount — get an independent working copy rather than a
 * shared reference to the seed arrays.
 *
 * Session starts signed out (`currentUserId: null`); the Login page dispatches
 * `LOGIN`. No preview is active and no email opt-out preferences are set.
 */
export function createInitialState(): AppState {
  return {
    users: [...seedUsers],
    logs: [...seedLogs],
    comments: [...seedComments],
    books: [...seedBooks],
    bookNotes: [...seedBookNotes],
    notifications: [...seedNotifications],
    tags: [...seedTags],
    announcements: [...seedAnnouncements],
    logTags: [...seedLogTags],
    bookTags: [...seedBookTags],
    currentUserId: null,
    previewRole: null,
    emailOptOut: {},
  };
}

/** Convenience initial state for `useReducer` lazy init or direct use. */
export const initialState: AppState = createInitialState();

/**
 * Derive the Active_Role from the current state (R4.2):
 *   activeRole = previewRole ?? signed-in user's role
 * Returns `null` while signed out with no preview.
 */
function resolveActiveRole(state: AppState): Role | null {
  if (state.previewRole !== null) {
    return state.previewRole;
  }
  if (state.currentUserId === null) {
    return null;
  }
  const signedIn = state.users.find((u) => u.id === state.currentUserId);
  return signedIn ? signedIn.role : null;
}

/**
 * Whether mutating actions must be a no-op for the current active role.
 * True exactly when the active role is `read_only` (R5, Property 3).
 */
function isMutationBlocked(state: AppState): boolean {
  const activeRole = resolveActiveRole(state);
  return activeRole !== null && !canInteract(activeRole);
}

/** Exhaustiveness guard: makes an unhandled action variant a compile error. */
function assertNever(action: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(action)}`);
}

/**
 * The pure store reducer. Given the current state and an action, returns the
 * next state without mutating the input.
 */
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // ---- Session actions (never gated by read-only) ----
    case "LOGIN":
      // Establish the mock session and clear any stale preview (R4.2).
      return { ...state, currentUserId: action.userId, previewRole: null };

    case "LOGOUT":
      // Clear the session and any active preview.
      return { ...state, currentUserId: null, previewRole: null };

    case "SET_PREVIEW_ROLE":
      // Admin "View As" override (R4.5).
      return { ...state, previewRole: action.role };

    case "CLEAR_PREVIEW_ROLE":
      // Exit preview; active role falls back to the signed-in role (R4.10).
      return { ...state, previewRole: null };

    // ---- Mutating actions (no-op while active role is read_only) ----
    case "ADD_LOG": {
      if (isMutationBlocked(state)) return state;
      // Append exactly the new log plus its tag associations; preserve all
      // existing logs and logTags (Property 12).
      const newLogTags = action.logTagIds.map((tagId) => ({
        log_id: action.log.id,
        tag_id: tagId,
      }));
      return {
        ...state,
        logs: [...state.logs, action.log],
        logTags: [...state.logTags, ...newLogTags],
      };
    }

    case "ADD_COMMENT": {
      if (isMutationBlocked(state)) return state;
      // Append exactly the new comment; preserve all existing comments (P12).
      return { ...state, comments: [...state.comments, action.comment] };
    }

    case "MARK_NOTIFICATION_READ": {
      if (isMutationBlocked(state)) return state;
      // Set only the target notification's `is_read` to true; preserve every
      // other notification and field (Property 14, R16.4).
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.notificationId ? { ...n, is_read: true } : n,
        ),
      };
    }

    case "DELETE_ANNOUNCEMENT": {
      if (isMutationBlocked(state)) return state;
      // Remove only the target announcement; preserve all others (P13, R6.8).
      return {
        ...state,
        announcements: state.announcements.filter(
          (a) => a.id !== action.announcementId,
        ),
      };
    }

    case "TOGGLE_PIN_ANNOUNCEMENT": {
      if (isMutationBlocked(state)) return state;
      // Flip only the target announcement's `is_pinned`; preserve all others.
      return {
        ...state,
        announcements: state.announcements.map((a) =>
          a.id === action.announcementId
            ? { ...a, is_pinned: !a.is_pinned }
            : a,
        ),
      };
    }

    case "DELETE_NOTE": {
      if (isMutationBlocked(state)) return state;
      // Remove only the target note; preserve all others (P13, R14.11).
      return {
        ...state,
        bookNotes: state.bookNotes.filter((note) => note.id !== action.noteId),
      };
    }

    case "CHANGE_USER_RANK": {
      if (isMutationBlocked(state)) return state;
      // Set only the target user's rank; preserve every other user and field
      // (Property 14, R18.8).
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId ? { ...u, rank: action.rank } : u,
        ),
      };
    }

    case "SUSPEND_USER": {
      if (isMutationBlocked(state)) return state;
      // Set only the target user's role to `read_only`; preserve every other
      // user and field (Property 14, R18.9).
      return {
        ...state,
        users: state.users.map((u) =>
          u.id === action.userId ? { ...u, role: "read_only" } : u,
        ),
      };
    }

    case "SET_EMAIL_OPT_OUT": {
      if (isMutationBlocked(state)) return state;
      // Faithful, idempotent setter for exactly the target user's preference
      // (Property 15, R19.3).
      return {
        ...state,
        emailOptOut: { ...state.emailOptOut, [action.userId]: action.optOut },
      };
    }

    case "HYDRATE_FROM_DB": {
      // Replace entity collections with data fetched from Supabase.
      // Only replaces collections that are provided in the payload;
      // session fields (currentUserId, previewRole, emailOptOut) are preserved.
      const { payload } = action;
      return {
        ...state,
        ...(payload.users !== undefined && { users: payload.users }),
        ...(payload.logs !== undefined && { logs: payload.logs }),
        ...(payload.comments !== undefined && { comments: payload.comments }),
        ...(payload.books !== undefined && { books: payload.books }),
        ...(payload.bookNotes !== undefined && { bookNotes: payload.bookNotes }),
        ...(payload.notifications !== undefined && { notifications: payload.notifications }),
        ...(payload.tags !== undefined && { tags: payload.tags }),
        ...(payload.announcements !== undefined && { announcements: payload.announcements }),
        ...(payload.logTags !== undefined && { logTags: payload.logTags }),
        ...(payload.bookTags !== undefined && { bookTags: payload.bookTags }),
      };
    }

    default:
      // The union is exhaustive; this keeps the reducer total and turns any
      // future unhandled variant into a compile-time error.
      return assertNever(action);
  }
}
