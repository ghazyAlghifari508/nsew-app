// NSEW Phase 2 Frontend — mock book seed (Requirement 1.6; supports R13, R14)
//
// Covers ALL FOUR BookFormats (pdf, epub, chm, htm). Some books have associated
// notes in ./book_notes.ts and some have none (R14.10 empty-notes state).
// `uploaded_by` references an existing user id; `file_url` is a placeholder
// path only (no real download occurs in this frontend-only build, R14.3).

import type { Book } from "@/types";

export const books: Book[] = [
  {
    id: "book-001",
    title: "Foundations of Contemplative Practice",
    description:
      "An introductory volume on posture, breath, and attention, intended for students in their first year at the school.",
    file_url: "/mock-files/foundations-of-contemplative-practice.pdf",
    uploaded_by: "user-admin",
    created_at: "2025-04-02T10:00:00.000Z",
    file_format: "pdf",
  },
  {
    id: "book-002",
    title: "The Language of Symbols",
    description:
      "A reference on recurring symbols across esoteric traditions and the discipline of reading them without forcing meaning.",
    file_url: "/mock-files/the-language-of-symbols.epub",
    uploaded_by: "user-teacher-1",
    created_at: "2025-05-18T10:00:00.000Z",
    file_format: "epub",
  },
  {
    id: "book-003",
    title: "Notes on the Alchemical Opus",
    description:
      "A study of the classical stages of transformation, with commentary on the dangers of rushing the early work.",
    file_url: "/mock-files/notes-on-the-alchemical-opus.chm",
    uploaded_by: "user-teacher-2",
    created_at: "2025-06-30T10:00:00.000Z",
    file_format: "chm",
  },
  {
    id: "book-004",
    title: "Dreamwork: A Practical Primer",
    description:
      "Methods for keeping a dream record and distinguishing genuine symbolic material from ordinary mental residue.",
    file_url: "/mock-files/dreamwork-a-practical-primer.htm",
    uploaded_by: "user-senior-1",
    created_at: "2025-08-11T10:00:00.000Z",
    file_format: "htm",
  },
  {
    id: "book-005",
    title: "Cosmology and the Classical Planets",
    description:
      "An overview of the planetary correspondences and their place in the school's calendar and ritual cycle.",
    file_url: "/mock-files/cosmology-and-the-classical-planets.pdf",
    uploaded_by: "user-admin",
    created_at: "2025-09-05T10:00:00.000Z",
    file_format: "pdf",
  },
  {
    id: "book-006",
    title: "On Ritual Posture",
    description:
      "A concise treatment of bodily stance in ritual, relating the four temperaments to their points of contact with the ground.",
    file_url: "/mock-files/on-ritual-posture.epub",
    uploaded_by: "user-teacher-1",
    created_at: "2025-10-19T10:00:00.000Z",
    file_format: "epub",
  },
];
