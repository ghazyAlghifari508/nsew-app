"use client";

// NSEW Phase 2 Frontend — Log detail client island (task 15.2, Requirement 8)
//
// The interactive heart of the Log_Detail_Page (`/logs/[id]`). It is a
// `"use client"` island because it reads the in-session store (`useStore`) and
// the derived session (`useSession`), both client-only hooks. The Server
// Component segment (`page.tsx`) passes only the route `id` down to it.
//
// Responsibilities, mapped to Requirement 8:
//   • Hydration phase → Loading_Skeleton (R8.7, R20.1). Because the store seeds
//     client-side, the first paint has no store; we render the skeleton until
//     mounted, exactly like the brief data-loading phase the requirement targets.
//   • Not-found id → not-found Empty_State, with NO content and NO thread
//     (R8.6). Falls back through `EmptyState` (the segment also has `error.tsx`).
//   • Valid id → show type, content (description), visibility, tags, and author
//     attribution via `authorLabel(log, author)` (R8.1, R8.2). "Anonymous" is
//     shown iff `log.is_anonymous`.
//   • Comment_Thread sourced from the store, filtered by `log_id` and sorted
//     created_at ASC (R8.3).
//   • Comment input rendered ONLY when `canInteract(activeRole)` AND the log has
//     loaded (R8.4, R8.10). Read-only / signed-out hide it entirely.
//
// No `any` is used (Requirement 1.8).

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileQuestion, Globe, Lock, MessageSquare, Tag as TagIcon } from "lucide-react";

import type { Comment, Log, Tag, User, VisibilityOption } from "@/types";
import { authorLabel } from "@/lib/derivations";
import { canInteract } from "@/lib/permissions";
import { useSession, useStore } from "@/lib/store/AppStoreProvider";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";

import { CommentForm } from "./CommentForm";
import { CommentThread } from "./CommentThread";

export interface LogDetailClientProps {
  /** The dynamic `[id]` route param, forwarded from the Server segment. */
  logId: string;
}

/** Human-readable label for each Log_Type (sentence case for display). */
const LOG_TYPE_LABELS: Record<Log["log_type"], string> = {
  experience: "Experience",
  insight: "Insight",
  knowledge: "Knowledge",
  question: "Question",
};

/** Human-readable label for each Visibility_Option (R8.1 display). */
const VISIBILITY_LABELS: Record<VisibilityOption, string> = {
  teacher_only: "Teacher only",
  teacher_senior: "Teacher + Senior Member",
  teacher_intermediate: "Teacher + Intermediate Member",
  teacher_senior_intermediate: "Teacher + Senior + Intermediate Member",
  public: "Public to all",
};

/** Resolve the tag names linked to a log via the `logTags` join + `tags`. */
function tagsForLog(logId: string, logTags: { log_id: string; tag_id: string }[], tags: Tag[]): Tag[] {
  const tagIds = logTags.filter((lt) => lt.log_id === logId).map((lt) => lt.tag_id);
  return tags.filter((t) => tagIds.includes(t.id));
}

/** Comments for a log, sorted by `created_at` ascending (oldest first, R8.3). */
function threadFor(logId: string, comments: Comment[]): Comment[] {
  return comments
    .filter((c) => c.log_id === logId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function LogDetailClient({ logId }: LogDetailClientProps) {
  const { state } = useStore();
  const { currentUser, activeRole } = useSession();

  // Hydration gate (R8.7): the store is seeded client-side, so we render the
  // Loading_Skeleton until the component has mounted. This mirrors the brief
  // data-loading phase the requirement describes and avoids a flash of the
  // not-found state before the store is available.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const log: Log | undefined = useMemo(
    () => state.logs.find((l) => l.id === logId),
    [state.logs, logId],
  );

  const author: User | undefined = useMemo(
    () => (log ? state.users.find((u) => u.id === log.user_id) : undefined),
    [state.users, log],
  );

  const tags: Tag[] = useMemo(
    () => (log ? tagsForLog(logId, state.logTags, state.tags) : []),
    [log, logId, state.logTags, state.tags],
  );

  const comments: Comment[] = useMemo(
    () => (log ? threadFor(logId, state.comments) : []),
    [log, logId, state.comments],
  );

  // R8.7: brief hydration phase shows a content-mirroring skeleton.
  if (!mounted) {
    return (
      <div className="w-full max-w-6xl">
        <LoadingSkeleton variant="detail" rows={4} />
      </div>
    );
  }

  // R8.6: unknown id → not-found Empty_State, no content and no thread.
  if (log === undefined) {
    return (
      <div className="w-full max-w-6xl">
        <EmptyState
          icon={FileQuestion}
          title="Log not found"
          message="This log doesn't exist or may have been removed. It might have a different link."
          action={
            <Button asChild variant="outline">
              <Link href="/logs">Back to logs</Link>
            </Button>
          }
        />
      </div>
    );
  }

  // Comment input shows only for interacting roles once the log has loaded
  // (R8.4, R8.10). `canInteract` is false for `read_only`; signed-out has no
  // `currentUser`, so the form is hidden in both cases.
  const showCommentInput =
    currentUser !== null && activeRole !== null && canInteract(activeRole);

  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title={LOG_TYPE_LABELS[log.log_type]}
        description={`By ${authorLabel(log, author)}`}
      />

      <Card>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{LOG_TYPE_LABELS[log.log_type]}</Badge>
            <Badge variant="outline" className="gap-1">
              {log.visibility === "public" ? (
                <Globe className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Lock className="h-3 w-3" aria-hidden="true" />
              )}
              {VISIBILITY_LABELS[log.visibility]}
            </Badge>
          </div>
          <CardTitle className="text-sm font-normal text-muted-foreground">
            {authorLabel(log, author)}
            <span aria-hidden="true"> · </span>
            <time dateTime={log.log_date}>{log.log_date}</time>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
            {log.description}
          </p>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <TagIcon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              {tags.map((tag) => (
                <Badge key={tag.id} variant="outline">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Comment_Thread (R8.3): rendered once the log has loaded and we're not in
          the skeleton / not-found state. */}
      <section className="mt-8 space-y-4" aria-label="Comments">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-base font-semibold text-foreground">
            Comments ({comments.length})
          </h2>
        </div>

        {comments.length > 0 ? (
          <CommentThread comments={comments} users={state.users} />
        ) : (
          <EmptyState
            icon={MessageSquare}
            title="No comments yet"
            message={
              showCommentInput
                ? "Be the first to share a response below."
                : "There are no comments on this log yet."
            }
          />
        )}

        {/* Comment input only for interacting roles (R8.4, R8.10). */}
        {showCommentInput && (
          <div className="pt-2">
            <CommentForm logId={log.id} currentUserId={currentUser.id} />
          </div>
        )}
      </section>
    </div>
  );
}
