"use client";

// NSEW Phase 2 Frontend — Book note composer (task 19.2, Requirement 14.4)
//
// The gated "create note" affordance for the Book_Detail_Page. Rendered ONLY by
// `BookDetailClient` when `canManageNotes(activeRole)` is true (R14.4), so it is
// never shown to intermediate_member / member / read_only (R14.5).
//
// SCOPE NOTE (documented, frontend-only build): the in-session store contract
// (`AppAction` in `/lib/store/actions.ts`) intentionally has NO `ADD_NOTE` /
// `EDIT_NOTE` action — the design wires only `DELETE_NOTE` for the Book detail
// page, and note authoring depends on real file storage that is explicitly out
// of scope (requirements Introduction / Out of Scope). To avoid falsely
// implying persistence, this composer presents the create control (a small
// textarea + "Add note" button), validates that the content is non-empty, and
// on submit surfaces an informational toast rather than mutating the store. The
// control is collapsed behind an "Add note" toggle so the notes list stays the
// focus. Editing is likewise a display-only control on each note (see NoteList).
//
// No `any` is used (Requirement 1.8). Anti AI Slop: lucide icons only, no emoji.

import { useState } from "react";
import { Plus, Send, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export function NoteComposer() {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");

  function handleAddNote() {
    // Lightweight client-side validation: a note needs at least one
    // non-whitespace character. No store mutation occurs (see SCOPE NOTE).
    if (content.trim().length === 0) {
      toast.error("Write something before adding the note.");
      return;
    }
    toast.info("Adding notes isn't available in this preview build.");
    setContent("");
    setOpen(false);
  }

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add note
      </Button>
    );
  }

  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <label
          htmlFor="new-note-content"
          className="text-sm font-medium text-foreground"
        >
          New note
        </label>
        <Textarea
          id="new-note-content"
          rows={3}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Share a note about this book…"
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setContent("");
              setOpen(false);
            }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={handleAddNote}>
            <Send className="h-4 w-4" aria-hidden="true" />
            Add note
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
