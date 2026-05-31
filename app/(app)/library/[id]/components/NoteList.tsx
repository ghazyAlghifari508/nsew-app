"use client";

// NSEW Phase 2 Frontend — Book notes list (task 19.2, Requirement 14)
//
// Renders the notes section of the Book_Detail_Page. A `"use client"` component
// because it forwards per-note delete requests to the parent island and renders
// the gated management controls.
//
// Requirement mapping:
//   • R14.2  — `notes` arrive already sorted most-recent-first (the parent uses
//     `sortNotesByDateDesc`); each note shows its creation date via a stable,
//     locale-neutral formatter (no hydration drift).
//   • R14.4 / R14.5 — when `canManage` is true, each note shows Edit + Delete
//     controls and the section shows the create affordance (`composer`);
//     otherwise none of these render.
//   • R14.6  — Delete forwards the note to the parent via `onRequestDelete`,
//     which opens the shared `ConfirmationDialog`. This component never deletes
//     directly.
//   • R14.10 — when `notes` is empty, a notes Empty_State is shown and the notes
//     list is NOT rendered.
//   • R14.13 — a note with an attachment shows the attachment reference (file
//     name + format badge) alongside it.
//
// No `any` is used (Requirement 1.8).

import type { ReactNode } from "react";
import { FileText, MessageSquareText, Paperclip, Pencil, Trash2 } from "lucide-react";

import type { BookNote, User } from "@/types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";

export interface NoteListProps {
  /** Notes for the book, already sorted most-recent-first (R14.2). */
  notes: BookNote[];
  /** All users, for resolving each note's author label. */
  users: User[];
  /** Whether note management controls (edit/delete/create) are shown (R14.4/5). */
  canManage: boolean;
  /** Called when a delete is requested for a note; opens the confirm dialog. */
  onRequestDelete: (note: BookNote) => void;
  /** Optional create affordance rendered above the list when permitted. */
  composer?: ReactNode;
}

/**
 * Stable, locale-neutral date formatter. `en-CA` yields YYYY-MM-DD, which is
 * deterministic across server/client and avoids any hydration mismatch — the
 * same approach used by the log detail / comment thread.
 */
function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString("en-CA");
}

/** The human-facing author label: display name when present, else username. */
function authorName(users: User[], authorId: string): string {
  const user = users.find((u) => u.id === authorId);
  if (user === undefined) {
    return "Unknown";
  }
  const display = user.display_name;
  if (display !== undefined && display.trim().length > 0) {
    return display;
  }
  return user.username;
}

/** Extract a readable file name from an attachment URL/path. */
function attachmentName(url: string): string {
  const segments = url.split("/");
  const last = segments[segments.length - 1];
  return last.length > 0 ? last : url;
}

function NoteItem({
  note,
  users,
  canManage,
  onRequestDelete,
}: {
  note: BookNote;
  users: User[];
  canManage: boolean;
  onRequestDelete: (note: BookNote) => void;
}) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="text-sm font-medium text-foreground">
            {authorName(users, note.author_id)}
            <span aria-hidden="true"> · </span>
            <time
              dateTime={note.created_at}
              className="font-normal text-muted-foreground"
            >
              {formatDate(note.created_at)}
            </time>
          </div>

          {/* R14.4: edit + delete controls only when permitted. Edit is a
              display affordance in this frontend-only build (see NoteComposer). */}
          {canManage && (
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled
                aria-label="Edit note"
                title="Editing isn't available in this preview build"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onRequestDelete(note)}
                aria-label="Delete note"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
          {note.content}
        </p>

        {/* R14.13: attachment reference when present. */}
        {note.attachment_url !== null && (
          <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 px-3 py-2">
            <Paperclip
              className="h-3.5 w-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="text-sm text-foreground/90">
              {attachmentName(note.attachment_url)}
            </span>
            {note.attachment_format && (
              <Badge variant="secondary" className="uppercase">
                {note.attachment_format}
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function NoteList({
  notes,
  users,
  canManage,
  onRequestDelete,
  composer,
}: NoteListProps) {
  return (
    <section className="mt-8 space-y-4" aria-label="Notes">
      <div className="flex items-center gap-2">
        <MessageSquareText
          className="h-4 w-4 text-muted-foreground"
          aria-hidden="true"
        />
        <h2 className="text-base font-semibold text-foreground">
          Notes ({notes.length})
        </h2>
      </div>

      {/* R14.4: create affordance only when permitted. */}
      {composer}

      {notes.length > 0 ? (
        <ul className="space-y-4">
          {notes.map((note) => (
            <li key={note.id}>
              <NoteItem
                note={note}
                users={users}
                canManage={canManage}
                onRequestDelete={onRequestDelete}
              />
            </li>
          ))}
        </ul>
      ) : (
        // R14.10: notes Empty_State; the notes list is not rendered.
        <EmptyState
          icon={FileText}
          title="No notes yet"
          message={
            canManage
              ? "No contributor notes for this book yet. Add the first note above."
              : "No contributor notes have been added for this book yet."
          }
        />
      )}
    </section>
  );
}
