// NSEW Phase 2 Frontend — mock user seed (Requirement 1.6)
//
// Covers ALL SIX roles (admin, teacher, senior_member, intermediate_member,
// member, read_only) and all member ranks. `rank` is null for admin/teacher/
// read_only and a MemberRank for member-tier roles (see /types User contract).
// Stable, human-readable ids (e.g. "user-admin") keep cross-references valid.
//
// Login credentials are intentionally NOT stored on the User shape (the Tech
// Stack 1.11 `users` table — and therefore the User type — has no password
// field). They live in ./credentials.ts as a separate MockCredential[] keyed by
// email, which task 6.1 (login credential matching, Property 24) consumes.

import type { User } from "@/types";

export const users: User[] = [
  {
    id: "user-admin",
    email: "evance@nsew.school",
    role: "admin",
    created_at: "2025-03-01T09:00:00.000Z",
    username: "evance",
    display_name: "Eleanor Vance",
    rank: null,
  },
  {
    id: "user-teacher-1",
    email: "mthorne@nsew.school",
    role: "teacher",
    created_at: "2025-03-04T09:00:00.000Z",
    username: "mthorne",
    display_name: "Marcus Thorne",
    rank: null,
  },
  {
    id: "user-teacher-2",
    email: "hbrandt@nsew.school",
    role: "teacher",
    created_at: "2025-04-12T09:00:00.000Z",
    username: "hbrandt",
    display_name: "Helena Brandt",
    rank: null,
  },
  {
    id: "user-senior-1",
    email: "acole@nsew.school",
    role: "senior_member",
    created_at: "2025-05-20T09:00:00.000Z",
    username: "acole",
    display_name: "Adrian Cole",
    rank: "senior_member",
  },
  {
    id: "user-senior-2",
    email: "rhart@nsew.school",
    role: "senior_member",
    created_at: "2025-06-02T09:00:00.000Z",
    username: "rhart",
    display_name: "Rosalind Hart",
    rank: "senior_member",
  },
  {
    id: "user-intermediate-1",
    email: "trenn@nsew.school",
    role: "intermediate_member",
    created_at: "2025-07-15T09:00:00.000Z",
    username: "trenn",
    display_name: "Tobias Renn",
    rank: "intermediate_member",
  },
  {
    id: "user-intermediate-2",
    email: "msolano@nsew.school",
    role: "intermediate_member",
    created_at: "2025-08-09T09:00:00.000Z",
    username: "msolano",
    display_name: "Mira Solano",
    rank: "intermediate_member",
  },
  {
    id: "user-member-1",
    email: "dfrost@nsew.school",
    role: "member",
    created_at: "2025-09-21T09:00:00.000Z",
    username: "dfrost",
    display_name: "Daniel Frost",
    rank: "member",
  },
  {
    id: "user-member-2",
    email: "pnair@nsew.school",
    role: "member",
    created_at: "2025-10-03T09:00:00.000Z",
    username: "pnair",
    display_name: "Priya Nair",
    rank: "member",
  },
  {
    // No display_name on purpose: exercises the greeting fallback to username (R6.1).
    id: "user-member-3",
    email: "omaddox@nsew.school",
    role: "member",
    created_at: "2025-11-18T09:00:00.000Z",
    username: "omaddox",
    rank: "member",
  },
  {
    id: "user-readonly",
    email: "cwebb@nsew.school",
    role: "read_only",
    created_at: "2025-12-07T09:00:00.000Z",
    username: "cwebb",
    display_name: "Cassian Webb",
    rank: null,
  },
];
