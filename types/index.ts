// NSEW Phase 2 Frontend — Shared TypeScript types
//
// All Core_Entity types mirror the Tech Stack 1.11 core database table schemas
// (`users`, `logs`, `comments`, `books`, `book_notes`, `tags`, `notifications`)
// exactly for the listed fields (Requirement 1.7). UI-only fields required by the
// requirements are added as clearly-commented "UI extension" fields that do not
// conflict with the future Supabase schema. No `any` is used anywhere (Requirement 1.8).

// ---- Roles & ranks ----

/** The six access levels (Requirement 4.1). */
export type Role =
  | "admin"
  | "teacher"
  | "senior_member"
  | "intermediate_member"
  | "member"
  | "read_only";

// Member belt rank used by the admin change-rank control (R18). For member-tier
// roles, role and rank align; rank is the human-facing belt label.
export type MemberRank = "senior_member" | "intermediate_member" | "member";

/** The four log categories (Glossary: Log_Type). */
export type LogType = "experience" | "insight" | "knowledge" | "question";

/** Lifecycle state of a log (Glossary: Log_Status). UI extension. */
export type LogStatus = "draft" | "submitted";

/** In-app notification categories (Requirement 16.2). */
export type NotificationType =
  | "log_submitted_for_review"
  | "new_comment"
  | "mention"
  | "new_announcement";

/**
 * Selectable visibility scope for a log. The role-dependent option subsets are
 * defined in Requirement 10 / `/lib/visibility.ts`; this is the full value space.
 */
export type VisibilityOption =
  | "teacher_only"
  | "teacher_senior"
  | "teacher_intermediate"
  | "teacher_senior_intermediate"
  | "public";

/** Supported ebook file formats (PRD 4.9). */
export type BookFormat = "pdf" | "epub" | "chm" | "htm";

/** Supported note attachment formats (PRD 4.9). */
export type AttachmentFormat = "png" | "jpg" | "pdf";

// ---- users (Tech Stack 1.11: id, email, role, created_at) ----
export interface User {
  id: string;
  email: string;
  role: Role;
  created_at: string; // ISO 8601
  // UI extensions:
  username: string; // UI extension — R2.2, R15.1, R18.1
  display_name?: string; // UI extension — R6.1 (greeting; falls back to username)
  rank: MemberRank | null; // UI extension — R15.1, R18.1 (null for admin/teacher/read_only)
}

// ---- logs (Tech Stack 1.11) ----
export interface Log {
  id: string;
  user_id: string;
  log_type: LogType;
  description: string; // the log's content (R8.1, R9.1)
  log_date: string; // ISO date (graph X axis, date-range filter)
  visibility: VisibilityOption;
  is_anonymous: boolean; // R8.2, R9.7
  created_at: string;
  // UI extension:
  status: LogStatus; // UI extension — draft logs are private (PRD section 3)
}

// ---- comments (Tech Stack 1.11) ----
export interface Comment {
  id: string;
  log_id: string;
  user_id: string;
  content: string; // 1..1000 chars (R8.4, R8.8, R8.9)
  created_at: string;
}

// ---- books (Tech Stack 1.11) ----
export interface Book {
  id: string;
  title: string;
  description: string;
  file_url: string;
  uploaded_by: string; // user id
  created_at: string;
  // UI extension:
  file_format: BookFormat; // UI extension — R14.3 download label
}

// ---- book_notes (Tech Stack 1.11) ----
export interface BookNote {
  id: string;
  book_id: string;
  author_id: string;
  content: string;
  attachment_url: string | null; // R14.13
  created_at: string; // R14.2 (shown per note)
  // UI extension:
  attachment_format?: AttachmentFormat; // UI extension
}

// ---- notifications (Tech Stack 1.11) ----
export interface Notification {
  id: string;
  user_id: string; // recipient
  type: NotificationType;
  reference_id: string; // related entity (R16.2)
  is_read: boolean; // R16.3, R16.4
  created_at: string;
}

// ---- tags (Tech Stack 1.11: tags, log_tags, book_tags) ----
export interface Tag {
  id: string;
  name: string;
} // PRD 4.12

/** Join entity linking a log to a tag (Tech Stack 1.11 `log_tags`). */
export interface LogTag {
  log_id: string;
  tag_id: string;
}

/** Join entity linking a book to a tag (Tech Stack 1.11 `book_tags`). */
export interface BookTag {
  book_id: string;
  tag_id: string;
}

// ---- UI-only extension entities (not in Tech Stack 1.11) ----
// Announcement is required by PRD 4.7 / Requirement 6 but has no core table;
// modeled as a UI extension for this frontend-only build.
export interface Announcement {
  id: string;
  content: string;
  author_id: string;
  is_pinned: boolean; // UI extension — R6.2, R6.3
  created_at: string; // ordering within group (R6.2)
}
