"use client";

// NSEW Phase 2 Frontend — Book detail client island (task 19.2, Requirement 14)
//
// The interactive heart of the Book_Detail_Page (`/library/[id]`). It is a
// `"use client"` island because it reads the in-session store (`useStore`) and
// the derived session (`useSession`), both client-only hooks, and it owns the
// note-delete `ConfirmationDialog` + success toast. The Server Component
// segment (`page.tsx`) passes only the route `id` down to it.
//
// Responsibilities, mapped to Requirement 14:
//   • Hydration phase → Loading_Skeleton (R14.9, R20.1). The store seeds
//     client-side, so the first paint has no store; we render the skeleton
//     until mounted, mirroring the brief data-loading phase the requirement
//     targets and avoiding a flash of the not-found state.
//   • Not-found id → not-found Empty_State with NO book content, NO notes, and
//     NO download control (R14.7). If that Empty_State were to throw, the
//     segment `error.tsx` is the documented fall-back (R14.8).
//   • Valid id → show the book's title, description, and tags via the
//     `bookTags` join + `tags` (R14.1).
//   • Download control labeled by `file_format` (e.g. "Download PDF") that
//     performs no real download (R14.3) — handled by `BookDownloadButton`.
//   • Notes sorted most-recent-first via `sortNotesByDateDesc`, each showing its
//     creation date and (when present) an attachment reference (R14.2, R14.13);
//     notes Empty_State when the book has none (R14.10) — handled by `NoteList`.
//   • Note create/edit/delete controls gated by `canManageNotes(activeRole)`
//     (R14.4, R14.5); delete flows through a `ConfirmationDialog` → `DELETE_NOTE`
//     + success toast, with cancel/dismiss retaining the note (R14.6, R14.11,
//     R14.12) — handled by `NoteList` + this island's dialog.
//
// No `any` is used (Requirement 1.8).

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, LibraryBig, Tag as TagIcon } from "lucide-react";
import { toast } from "sonner";

import type { Book, BookNote, Tag } from "@/types";
import { canManageNotes } from "@/lib/permissions";
import { sortNotesByDateDesc } from "@/lib/sorting";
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
import { ConfirmationDialog } from "@/components/shared/ConfirmationDialog";

import { BookDownloadButton } from "./BookDownloadButton";
import { NoteComposer } from "./NoteComposer";
import { NoteList } from "./NoteList";

export interface BookDetailClientProps {
  /** The dynamic `[id]` route param, forwarded from the Server segment. */
  bookId: string;
}

/** Resolve the tag records linked to a book via the `bookTags` join + `tags`. */
function tagsForBook(
  bookId: string,
  bookTags: { book_id: string; tag_id: string }[],
  tags: Tag[],
): Tag[] {
  const tagIds = bookTags
    .filter((bt) => bt.book_id === bookId)
    .map((bt) => bt.tag_id);
  return tags.filter((t) => tagIds.includes(t.id));
}

export function BookDetailClient({ bookId }: BookDetailClientProps) {
  const { state, dispatch } = useStore();
  const { currentUser, activeRole } = useSession();

  // Hydration gate (R14.9): the store is seeded client-side, so we render the
  // Loading_Skeleton until the component has mounted. This mirrors the brief
  // data-loading phase the requirement describes and avoids a flash of the
  // not-found state before the store is available.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // The note currently queued for delete confirmation (R14.6). `null` means the
  // dialog is closed. Mirrors the dashboard take-down / admin-suspend pattern.
  const [pendingDelete, setPendingDelete] = useState<BookNote | null>(null);

  const book: Book | undefined = useMemo(
    () => state.books.find((b) => b.id === bookId),
    [state.books, bookId],
  );

  const tags: Tag[] = useMemo(
    () => (book ? tagsForBook(bookId, state.bookTags, state.tags) : []),
    [book, bookId, state.bookTags, state.tags],
  );

  // Notes for this book, most-recent-first (R14.2). Reuses the shared
  // `sortNotesByDateDesc` helper rather than re-implementing the ordering.
  const notes: BookNote[] = useMemo(() => {
    if (!book) {
      return [];
    }
    return sortNotesByDateDesc(
      state.bookNotes.filter((n) => n.book_id === bookId),
    );
  }, [book, bookId, state.bookNotes]);

  // R14.9: brief hydration phase shows a content-mirroring skeleton.
  if (!mounted) {
    return (
      <div className="w-full max-w-6xl">
        <LoadingSkeleton variant="detail" rows={4} />
      </div>
    );
  }

  // R14.7: unknown id → not-found Empty_State; NO book content, NO notes, NO
  // download control. (R14.8: if this Empty_State throws, `error.tsx` catches.)
  if (book === undefined) {
    return (
      <div className="w-full max-w-6xl">
        <EmptyState
          icon={LibraryBig}
          title="Book not found"
          message="This book doesn't exist in the library or may have been removed. It might have a different link."
          action={
            <Button asChild variant="outline">
              <Link href="/library">Back to library</Link>
            </Button>
          }
        />
      </div>
    );
  }

  // R14.4 / R14.5: note create/edit/delete controls are shown ONLY for an
  // interacting note-managing role (admin / teacher / senior_member). A null
  // active role (signed out) is never permitted. `read_only`, `member`, and
  // `intermediate_member` therefore never see the controls.
  const canManage =
    currentUser !== null && activeRole !== null && canManageNotes(activeRole);

  // R14.6: open the confirmation dialog for a note delete request. The note is
  // NOT removed here — removal only happens on confirm. Because the dialog only
  // mounts/opens via this state, "if the dialog cannot be shown, do not remove"
  // holds: there is no code path that deletes without going through confirm.
  function handleRequestDelete(note: BookNote) {
    setPendingDelete(note);
  }

  // R14.11: confirm removes the note from the in-session store and shows a
  // success toast. The displayed list re-renders from the store, so the note
  // disappears immediately.
  async function handleConfirmDelete() {
    if (pendingDelete === null) {
      return;
    }

    // Optimistic update
    dispatch({ type: "DELETE_NOTE", noteId: pendingDelete.id });
    toast.success("Note deleted");

    // Persist to Supabase if configured
    const isConfigured =
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

    if (isConfigured) {
      try {
        const { deleteBookNote } = await import("@/app/actions/books");
        await deleteBookNote(pendingDelete.id);
      } catch (err) {
        console.error("Failed to persist note deletion:", err);
      }
    }

    setPendingDelete(null);
  }

  // R14.12: cancel / dismiss retains the note unchanged (no dispatch).
  function handleCancelDelete() {
    setPendingDelete(null);
  }

  return (
    <div className="w-full max-w-6xl">
      <PageHeader
        title={book.title}
        description="Book details, contributor notes, and the file download."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/library">
              <LibraryBig className="h-4 w-4" aria-hidden="true" />
              Library
            </Link>
          </Button>
        }
      />

      {/* Book header: title, description, tags, and the download control
          (R14.1, R14.3). */}
      <Card>
        <CardHeader className="gap-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-wide">
              {book.file_format.toUpperCase()}
            </span>
          </div>
          <CardTitle className="text-xl font-semibold tracking-tight text-foreground">
            {book.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
            {book.description}
          </p>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <TagIcon
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              {tags.map((tag) => (
                <Badge key={tag.id} variant="outline">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}

          <div className="pt-1">
            {/* R14.3: labeled by file_format, performs no real download. */}
            <BookDownloadButton
              fileFormat={book.file_format}
              title={book.title}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notes section (R14.2, R14.10, R14.13) + gated management controls
          (R14.4, R14.5, R14.6). */}
      <NoteList
        notes={notes}
        users={state.users}
        canManage={canManage}
        onRequestDelete={handleRequestDelete}
        composer={canManage ? <NoteComposer /> : null}
      />

      {/* Note delete confirmation gate (R14.6, R14.11, R14.12 / R20.6). Mounted
          once; opened by queuing a pending note. If this dialog cannot be
          shown, the note is never removed (removal only runs on confirm). */}
      <ConfirmationDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            // Routed through here on cancel/dismiss; confirm clears it itself.
            setPendingDelete(null);
          }
        }}
        title="Delete note?"
        description="This removes the note for the rest of this session. This action cannot be undone."
        confirmLabel="Delete note"
        cancelLabel="Keep note"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
