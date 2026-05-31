// NSEW Phase 2 Frontend — mock book-note seed (Requirement 1.6; supports R14.2, R14.13)
//
// Notes for a SUBSET of books (book-001, book-002, book-003). The remaining
// books (book-004, book-005, book-006) deliberately have NO notes so the notes
// Empty_State (R14.10) is demonstrable. Within a book, created_at varies so the
// most-recent-first ordering (R14.2) is meaningful. Some notes carry an
// attachment (attachment_url + attachment_format, R14.13) and some have
// attachment_url === null. Attachment formats cover png, jpg, and pdf.
// `author_id` references an existing note-capable user (admin/teacher/senior).

import type { BookNote } from "@/types";

export const bookNotes: BookNote[] = [
  {
    id: "note-001",
    book_id: "book-001",
    author_id: "user-teacher-1",
    content:
      "Chapter three's breathing sequence is best introduced only after students are steady in the seated posture from chapter two.",
    attachment_url: null,
    created_at: "2025-04-10T09:00:00.000Z",
  },
  {
    id: "note-002",
    book_id: "book-001",
    author_id: "user-senior-1",
    content:
      "I sketched the posture alignment described on page 18; the diagram clears up the shoulder placement that the text leaves implicit.",
    attachment_url: "/mock-files/notes/posture-alignment.png",
    attachment_format: "png",
    created_at: "2025-05-22T14:30:00.000Z",
  },
  {
    id: "note-003",
    book_id: "book-001",
    author_id: "user-admin",
    content:
      "Recommended as required reading for all first-year students from the autumn intake onward.",
    attachment_url: null,
    created_at: "2025-09-14T11:15:00.000Z",
  },
  {
    id: "note-004",
    book_id: "book-002",
    author_id: "user-teacher-2",
    content:
      "The appendix of symbol correspondences is useful, but remind students that the table is a starting point, not a dictionary.",
    attachment_url: "/mock-files/notes/symbol-correspondences.pdf",
    attachment_format: "pdf",
    created_at: "2025-06-01T10:45:00.000Z",
  },
  {
    id: "note-005",
    book_id: "book-002",
    author_id: "user-senior-2",
    content:
      "Cross-reference the dream-symbol section with the Dreamwork primer; the two volumes use the same vocabulary deliberately.",
    attachment_url: null,
    created_at: "2025-07-09T16:20:00.000Z",
  },
  {
    id: "note-006",
    book_id: "book-003",
    author_id: "user-teacher-2",
    content:
      "A photograph of the annotated stage diagram from the second edition, which the current file omits.",
    attachment_url: "/mock-files/notes/opus-stages.jpg",
    attachment_format: "jpg",
    created_at: "2025-07-12T13:05:00.000Z",
  },
];
