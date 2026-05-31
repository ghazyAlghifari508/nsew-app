// NSEW Phase 2 Frontend — mock login credentials (Requirement 1.6, supports R3.5/R3.6)
//
// WHY a separate module: the Core_Entity `User` type mirrors the Tech Stack 1.11
// `users` table, which has NO password column. Adding a password to `User` would
// pollute the entity shape and diverge from the future Supabase schema. Instead,
// login credentials live here as a mock-only `MockCredential[]` keyed by email.
// This keeps `@/types` clean (no `any`, no fabricated fields) while giving the
// login credential-matching helper (task 6.1 / Property 24, R3.5–R3.6) a typed
// source to match email + password against.
//
// PASSWORD CONVENTION: every seeded user's password is `<username>-pw`.
// e.g. admin "evance" -> "evance-pw"; member "dfrost" -> "dfrost-pw".
// Each credential's `email` matches exactly one User.email in ./users.ts.

import { users } from "./users";

/** Mock-only credential record. Not a Core_Entity; never persisted to Supabase. */
export interface MockCredential {
  email: string;
  password: string;
}

export const credentials: MockCredential[] = users.map((user) => ({
  email: user.email,
  password: `${user.username}-pw`,
}));
