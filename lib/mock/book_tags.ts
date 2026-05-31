// NSEW Phase 2 Frontend — mock book_tags join seed (Requirement 1.6; PRD 4.12)
//
// Links books to tags for the Library Tag filter (R13.3, R13.5). Every book_id
// exists in books.ts and every tag_id exists in tags.ts. Most books carry one or
// two tags so the tag filter has overlapping and distinct results to show.

import type { BookTag } from "@/types";

export const bookTags: BookTag[] = [
  { book_id: "book-001", tag_id: "tag-foundations" },
  { book_id: "book-001", tag_id: "tag-meditation" },
  { book_id: "book-002", tag_id: "tag-symbolism" },
  { book_id: "book-003", tag_id: "tag-alchemy" },
  { book_id: "book-003", tag_id: "tag-symbolism" },
  { book_id: "book-004", tag_id: "tag-dreamwork" },
  { book_id: "book-005", tag_id: "tag-cosmology" },
  { book_id: "book-006", tag_id: "tag-ritual" },
];
