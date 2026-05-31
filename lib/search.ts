// NSEW Phase 2 Frontend — Search Module
//
// Pure, deterministic, total search helpers used by the Library_Page and
// Members_Page. All matching mirrors the Phase 1 `ILIKE '%keyword%'` substring
// semantics (Tech Stack 1.9): case-insensitive substring matching where an
// empty/whitespace-only query matches everything.
//
// These functions are side-effect free and never mutate their inputs, so they
// are the basis for Property 7 (case-insensitive trimmed substring search).
// No `any` is used anywhere (Requirement 1.8).

import type { Book, User } from "@/types";

/**
 * Normalize a search query by removing leading and trailing whitespace
 * (Requirement 15.3). Inner whitespace is preserved so multi-word substrings
 * still match as typed.
 */
export function normalizeQuery(q: string): string {
  return q.trim();
}

/**
 * Case-insensitive substring match mirroring `ILIKE '%keyword%'`
 * (Tech Stack 1.9, Substring_Search).
 *
 * Semantics (exact):
 * 1. The query is trimmed of leading/trailing whitespace.
 * 2. If the trimmed query is empty (i.e. the original was empty or
 *    whitespace-only), the function returns `true` for ANY haystack — an empty
 *    query matches everything (Requirements 13.10, 15.4).
 * 3. Otherwise both sides are lowercased and the haystack is tested with
 *    `String.includes` against the trimmed, lowercased query
 *    (Requirements 13.4, 15.3).
 */
export function matchesSubstring(haystack: string, query: string): boolean {
  const normalized = normalizeQuery(query);
  if (normalized.length === 0) {
    return true;
  }
  return haystack.toLowerCase().includes(normalized.toLowerCase());
}

/**
 * Keep only the books whose `title` matches the query under Substring_Search
 * (Requirements 13.2, 13.4, 13.10). Order of the input is preserved; an
 * empty/whitespace-only query returns all books.
 */
export function filterBooksByTitle(books: Book[], q: string): Book[] {
  return books.filter((book) => matchesSubstring(book.title, q));
}

/**
 * Keep only the users whose `username` matches the query under
 * Substring_Search (Requirements 15.2–15.4). Order of the input is preserved;
 * an empty/whitespace-only query returns all users.
 */
export function filterMembersByUsername(users: User[], q: string): User[] {
  return users.filter((user) => matchesSubstring(user.username, q));
}
