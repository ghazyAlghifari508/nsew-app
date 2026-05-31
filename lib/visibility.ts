// NSEW Phase 2 — Visibility resolution (pure logic)
//
// Pure, deterministic, total functions that resolve the role-dependent set of
// log Visibility_Options (Requirement 10 / PRD 4.6), the default selection
// (Requirement 10.6), and the graph visibility classification (Requirement 11.5).
//
// These functions are the basis of Correctness Property 6. The per-role option
// sets and their ordering (most-restrictive-first) must match Requirement 10
// exactly: label text and `VisibilityOption` values are part of the contract.
//
// No `any` is used. Types are imported from `@/types` only.

import type { Role, VisibilityOption } from "@/types";

/** A single selectable visibility option: the stored value plus its display label. */
export interface VisibilityChoice {
  value: VisibilityOption;
  label: string;
}

// Reusable choice constants. Label text is verbatim from Requirement 10 / PRD 4.6.
// Note the deliberate wording differences per role (e.g. "Teachers only" for the
// teacher set vs "Teacher only" for member-tier sets, and "fellow Senior Members"
// for the senior_member set).
const TEACHER_TEACHERS_ONLY: VisibilityChoice = {
  value: "teacher_only",
  label: "Teachers only",
};
const TEACHER_PLUS_SENIOR: VisibilityChoice = {
  value: "teacher_senior",
  label: "Teacher + Senior Member",
};
const TEACHER_PLUS_INTERMEDIATE: VisibilityChoice = {
  value: "teacher_intermediate",
  label: "Teacher + Intermediate Member",
};
const TEACHER_PLUS_SENIOR_INTERMEDIATE: VisibilityChoice = {
  value: "teacher_senior_intermediate",
  label: "Teacher + Senior + Intermediate Member",
};
const PUBLIC_TO_ALL: VisibilityChoice = {
  value: "public",
  label: "Public to all",
};

// Member-tier sets use "Teacher only" (singular) and the senior_member set uses
// "Teacher + fellow Senior Members"; these are distinct labels from the teacher set.
const MEMBER_TEACHER_ONLY: VisibilityChoice = {
  value: "teacher_only",
  label: "Teacher only",
};
const SENIOR_TEACHER_PLUS_FELLOW_SENIOR: VisibilityChoice = {
  value: "teacher_senior",
  label: "Teacher + fellow Senior Members",
};
const MEMBER_TEACHER_PLUS_SENIOR: VisibilityChoice = {
  value: "teacher_senior",
  label: "Teacher + Senior Member",
};

// Exact per-role option sets, each ordered most-restrictive-first (teacher_only
// is always first), terminating in "Public to all".

/** Teacher set (Requirement 10.1) — also used as the author-tier fallback. */
const TEACHER_OPTIONS: readonly VisibilityChoice[] = [
  TEACHER_TEACHERS_ONLY,
  TEACHER_PLUS_SENIOR,
  TEACHER_PLUS_INTERMEDIATE,
  TEACHER_PLUS_SENIOR_INTERMEDIATE,
  PUBLIC_TO_ALL,
];

/** Senior member set (Requirement 10.2). */
const SENIOR_MEMBER_OPTIONS: readonly VisibilityChoice[] = [
  MEMBER_TEACHER_ONLY,
  SENIOR_TEACHER_PLUS_FELLOW_SENIOR,
  TEACHER_PLUS_SENIOR_INTERMEDIATE,
  PUBLIC_TO_ALL,
];

/** Intermediate member set (Requirement 10.3). */
const INTERMEDIATE_MEMBER_OPTIONS: readonly VisibilityChoice[] = [
  MEMBER_TEACHER_ONLY,
  MEMBER_TEACHER_PLUS_SENIOR,
  TEACHER_PLUS_SENIOR_INTERMEDIATE,
  PUBLIC_TO_ALL,
];

/** Member set (Requirement 10.4). */
const MEMBER_OPTIONS: readonly VisibilityChoice[] = [
  MEMBER_TEACHER_ONLY,
  MEMBER_TEACHER_PLUS_SENIOR,
  PUBLIC_TO_ALL,
];

/**
 * Returns the exact Visibility_Option set permitted for `role`, ordered
 * most-restrictive-first (Requirement 10.1–10.4, 10.5).
 *
 * `teacher`, `senior_member`, `intermediate_member`, and `member` are the
 * authoring roles with the precise sets defined in Requirement 10.
 *
 * `admin` and `read_only` are not authoring roles for new logs (design.md
 * "Visibility Module"). To keep this function total and non-throwing, they fall
 * back to the maximal author-tier set (the full teacher set). This is a safe,
 * superset choice whose first entry is still the most restrictive
 * (`teacher_only`), so `defaultVisibility` stays correct for every role. The
 * New_Log_Page additionally applies the Read-Only rules (R5) on top of this.
 *
 * A fresh array (with fresh choice objects) is returned on every call so callers
 * cannot mutate the shared constants.
 */
export function resolveVisibilityOptions(role: Role): VisibilityChoice[] {
  switch (role) {
    case "teacher":
      return TEACHER_OPTIONS.map((c) => ({ ...c }));
    case "senior_member":
      return SENIOR_MEMBER_OPTIONS.map((c) => ({ ...c }));
    case "intermediate_member":
      return INTERMEDIATE_MEMBER_OPTIONS.map((c) => ({ ...c }));
    case "member":
      return MEMBER_OPTIONS.map((c) => ({ ...c }));
    case "admin":
    case "read_only":
      // Author-tier fallback for non-authoring roles (see doc comment above).
      return TEACHER_OPTIONS.map((c) => ({ ...c }));
  }
}

/**
 * Returns the default (preselected) Visibility_Option for `role`: the first,
 * most-restrictive option of that role's set (Requirement 10.6). For every role
 * this is `"teacher_only"`, since each set is ordered most-restrictive-first.
 */
export function defaultVisibility(role: Role): VisibilityOption {
  return resolveVisibilityOptions(role)[0].value;
}

/**
 * Classifies a Visibility_Option for the graph visibility filter (Requirement
 * 11.5): `"public"` if and only if the value is `"public"`, otherwise
 * `"only_teacher"`.
 */
export function classifyGraphVisibility(
  v: VisibilityOption
): "public" | "only_teacher" {
  return v === "public" ? "public" : "only_teacher";
}
