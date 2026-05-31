// NSEW Phase 2 Frontend — Permissions Module
//
// Pure, deterministic role-permission predicates. No React, no side effects,
// no `any`. These functions are the single source of truth for role-based UI
// gating (consumed by `RoleGuard` and the page components) and the basis for
// the correctness property tests (Properties 1, 2, 5).
//
// `Role` is imported from the shared types module — it is NOT redefined here.
//
// Role membership encoded by each predicate (active role unless noted):
//   isRolePermitted          -> active ∈ allowed                              (R4.6, R4.7)
//   canInteract              -> every role EXCEPT read_only                   (R5.1, R5.4)
//   canAccessAdmin           -> { admin }                                     (R2.4, R2.11, R17, R18)
//   canManageAnnouncements   -> { admin, teacher, senior_member }            (R6.3, R6.4)
//   canManageNotes           -> { admin, teacher, senior_member }            (R14.4, R14.5)
//   canShowRolePreview       -> signed-in role === admin                      (R4.3, R4.8)
//   hasGraphReviewControls   -> { teacher, admin }                            (R12.1, R12.6)
//   canManageAnonymousOption -> teacher "hidden"; senior/intermediate/member "offered" (R9.6, R9.7)
//                               admin "offered", read_only "hidden" (documented below)

import type { Role } from "@/types";

/**
 * Generic role-guard predicate: true iff `active` is contained in the
 * `allowed` set. Backs the `RoleGuard` component (R4.6, R4.7).
 */
export function isRolePermitted(active: Role, allowed: readonly Role[]): boolean {
  return allowed.includes(active);
}

/**
 * Whether the active role may create/edit/delete content (comments, logs,
 * notes, etc.). False iff the role is `read_only` (R5.1, R5.4).
 */
export function canInteract(active: Role): boolean {
  return active !== "read_only";
}

/**
 * Whether the active role may access the Admin hub and admin sub-pages.
 * True iff the role is `admin` (R2.4, R2.11, R17, R18).
 */
export function canAccessAdmin(active: Role): boolean {
  return active === "admin";
}

/**
 * Whether the active role may pin / take down announcements on the Dashboard.
 * Permitted roles: admin, teacher, senior_member (R6.3); all other roles see
 * announcements without these controls (R6.4).
 */
export function canManageAnnouncements(active: Role): boolean {
  return active === "admin" || active === "teacher" || active === "senior_member";
}

/**
 * Whether the active role may create/edit/delete book notes on the Book detail
 * page. Permitted roles: admin, teacher, senior_member (R14.4); all other roles
 * do not see note CRUD controls (R14.5).
 */
export function canManageNotes(active: Role): boolean {
  return active === "admin" || active === "teacher" || active === "senior_member";
}

/**
 * Whether the Role_Preview_Switcher should be shown. Gated on the mock
 * signed-in user's role (NOT the active/previewed role) so an admin can always
 * return from a preview. True iff the signed-in role is `admin` (R4.3, R4.8).
 */
export function canShowRolePreview(signedIn: Role): boolean {
  return signedIn === "admin";
}

/**
 * Whether the active role gets the Teacher/Admin graph review controls
 * (member multi-select, date-range picker, export-to-PDF). Permitted roles:
 * teacher, admin (R12.1); hidden for senior_member/intermediate_member/member/
 * read_only (R12.6).
 */
export function hasGraphReviewControls(active: Role): boolean {
  return active === "teacher" || active === "admin";
}

/**
 * How the New_Log_Page should treat the "post anonymously" option for the
 * active role.
 *
 * Constrained by the requirements:
 *   - teacher                -> "hidden"  (R9.6: anonymous option hidden completely)
 *   - senior_member          -> "offered" (R9.7)
 *   - intermediate_member    -> "offered" (R9.7)
 *   - member                 -> "offered" (R9.7)
 *
 * Documented fallbacks for the non-authoring roles (R9.6/R9.7 do not constrain
 * these, so the choice is ours and is kept total + predictable):
 *   - admin     -> "offered"  Admin is a privileged role and is explicitly not a
 *                             teacher, so there is no teacher-anonymity concern;
 *                             offering the option is harmless and consistent with
 *                             the member tiers.
 *   - read_only -> "hidden"   Read-only accounts have all authoring controls
 *                             hidden/disabled (R5.1), so the anonymous option is
 *                             hidden as well.
 */
export function canManageAnonymousOption(active: Role): "hidden" | "offered" {
  switch (active) {
    case "teacher":
      return "hidden";
    case "senior_member":
    case "intermediate_member":
    case "member":
      return "offered";
    case "admin":
      return "offered";
    case "read_only":
      return "hidden";
  }
}
