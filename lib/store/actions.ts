// NSEW Phase 2 Frontend — Store actions & state shape
//
// This module is the single, framework-agnostic definition of the in-session
// store contract: the `AppState` shape and the `AppAction` discriminated union.
// It contains TYPES ONLY — no React, no side effects, no `any` (Requirement 1.8).
// The pure reducer in `./reducer.ts` and the `AppStoreProvider` (`./` provider,
// task 8.2) both consume these types.
//
// Design source of truth: design.md → "State Management: AppStoreProvider".
// The `AppState`/`AppAction` definitions below match that section exactly, with
// one documented extension (see `logTags`/`bookTags` on `AppState`).

import type {
  Announcement,
  Book,
  BookNote,
  BookTag,
  Comment,
  Log,
  LogTag,
  MemberRank,
  Notification,
  Role,
  Tag,
  User,
} from "@/types";

/**
 * The complete in-session store. Static seeds under `/lib/mock` populate a
 * working copy of this state once on mount; mutations operate on the working
 * copy only and never persist beyond the session (requirements Introduction).
 *
 * The primary entity collections (`users` … `announcements`), session fields
 * (`currentUserId`, `previewRole`), and `emailOptOut` are defined exactly as in
 * design.md.
 *
 * DOCUMENTED EXTENSION — `logTags` / `bookTags`:
 *   The design's `AppState` listed only the primary entity collections. We add
 *   the two tag-association join collections because:
 *     • `ADD_LOG` carries `logTagIds`, so the store must have somewhere to
 *       persist the new log↔tag associations (otherwise the supplied tag ids
 *       would be dropped). `logTags` is that home.
 *     • `bookTags` is tracked for parity with the `/lib/mock` seed barrel (which
 *       exports both `logTags` and `bookTags`) and to back the Library tag
 *       filter (R13.5). No action mutates `bookTags`; it is carried unchanged.
 */
export interface AppState {
  users: User[];
  logs: Log[];
  comments: Comment[];
  books: Book[];
  bookNotes: BookNote[];
  notifications: Notification[];
  tags: Tag[];
  announcements: Announcement[];
  /** Log↔tag associations; appended to by `ADD_LOG`. (Documented extension.) */
  logTags: LogTag[];
  /** Book↔tag associations; seeded, never mutated. (Documented extension.) */
  bookTags: BookTag[];
  /** Mock signed-in user id; `null` while signed out. */
  currentUserId: string | null;
  /** Admin "View As" override; `null` means no preview (R4.2). */
  previewRole: Role | null;
  /** userId → opted out of external email notifications (R19). */
  emailOptOut: Record<string, boolean>;
}

/**
 * Every store mutation expressed as a discriminated union. Matches design.md
 * exactly. Actions fall into two groups (see the reducer for read-only gating):
 *   • Session actions — LOGIN, LOGOUT, SET_PREVIEW_ROLE, CLEAR_PREVIEW_ROLE.
 *   • Mutating actions — everything else (gated to a no-op under `read_only`).
 */
export type AppAction =
  | { type: "LOGIN"; userId: string }
  | { type: "LOGOUT" }
  | { type: "SET_PREVIEW_ROLE"; role: Role }
  | { type: "CLEAR_PREVIEW_ROLE" }
  | { type: "ADD_LOG"; log: Log; logTagIds: string[] }
  | { type: "ADD_COMMENT"; comment: Comment }
  | { type: "MARK_NOTIFICATION_READ"; notificationId: string }
  | { type: "DELETE_ANNOUNCEMENT"; announcementId: string }
  | { type: "TOGGLE_PIN_ANNOUNCEMENT"; announcementId: string }
  | { type: "DELETE_NOTE"; noteId: string }
  | { type: "CHANGE_USER_RANK"; userId: string; rank: MemberRank }
  | { type: "SUSPEND_USER"; userId: string }
  | { type: "SET_EMAIL_OPT_OUT"; userId: string; optOut: boolean }
  | {
      type: "HYDRATE_FROM_DB";
      payload: Partial<
        Pick<
          AppState,
          | "users"
          | "logs"
          | "comments"
          | "books"
          | "bookNotes"
          | "notifications"
          | "tags"
          | "announcements"
          | "logTags"
          | "bookTags"
        >
      >;
    };
