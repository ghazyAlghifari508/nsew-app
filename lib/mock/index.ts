// NSEW Phase 2 Frontend — mock data barrel (Requirement 1.6)
//
// Single entry point for all static seed modules under /lib/mock. The store
// (/lib/store) seeds its working copy from these arrays once on mount; mutations
// operate on the working copy only (no persistence beyond session).
//
// Core_Entity seeds: users, logs, comments, books, bookNotes, notifications, tags.
// UI-extension / join seeds: announcements, logTags, bookTags.
// Mock-only auth: credentials (email -> password), consumed by login matching.

export { users } from "./users";
export { logs } from "./logs";
export { comments } from "./comments";
export { books } from "./books";
export { bookNotes } from "./book_notes";
export { notifications } from "./notifications";
export { tags } from "./tags";
export { announcements } from "./announcements";
export { logTags } from "./log_tags";
export { bookTags } from "./book_tags";
export { credentials, type MockCredential } from "./credentials";
