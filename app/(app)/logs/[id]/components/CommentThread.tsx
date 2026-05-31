// NSEW Phase 2 Frontend — Comment thread (task 15.2, R8.3, R8.8)
//
// Renders the Comment_Thread for a log. Pure presentational Server-compatible
// component (no client hooks, no `"use client"`): it receives the already
// filtered + sorted comments and the user list, and renders each entry.
//
// Sort order (documented choice): comments are ordered by `created_at`
// ASCENDING (oldest first) by `LogDetailClient`, so the thread reads top-to-
// bottom as a conversation and a newly posted comment (R8.8) appears at the
// BOTTOM — the natural place a reader looks for the latest reply.
//
// Author attribution reuses `authorLabel` semantics indirectly: comment authors
// are looked up by `user_id`; a missing author falls back to "Unknown" so the
// component is total. (Comments themselves are never anonymous — only logs carry
// `is_anonymous` — so we display the commenter's name directly.)
//
// No `any` is used (Requirement 1.8).

import type { Comment, User } from "@/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface CommentThreadProps {
  /** Comments for this log, already filtered by `log_id` and sorted. */
  comments: Comment[];
  /** All users, used to resolve each comment's author name. */
  users: User[];
}

/** The display name for a user: `display_name` (if non-empty) else `username`. */
function displayNameOf(user: User): string {
  const display = user.display_name;
  if (display !== undefined && display.trim().length > 0) {
    return display;
  }
  return user.username;
}

/** First-letter avatar fallback (upper-cased); "?" when the name is empty. */
function initialOf(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : "?";
}

/** Format an ISO timestamp as a stable, locale-neutral date (no hydration drift). */
function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  // `en-CA` yields YYYY-MM-DD, which is deterministic across server/client.
  return date.toLocaleDateString("en-CA");
}

export function CommentThread({ comments, users }: CommentThreadProps) {
  return (
    <ul className="space-y-4" data-testid="comment-thread">
      {comments.map((comment) => {
        const author = users.find((u) => u.id === comment.user_id);
        const name = author ? displayNameOf(author) : "Unknown";
        return (
          <li key={comment.id} className="flex gap-3">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="text-xs">
                {initialOf(name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium text-foreground">
                  {name}
                </span>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={comment.created_at}
                >
                  {formatDate(comment.created_at)}
                </time>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm text-foreground/90">
                {comment.content}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
